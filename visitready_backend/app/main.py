
from typing import Dict, List, Literal
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import networkx as nx

from .auth import router as auth_router


app = FastAPI(
    title="VisitReady API",
    description="Universal real-time service readiness platform",
    version="0.4.0",
)

# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication routes
app.include_router(auth_router)

Status = Literal["available", "unavailable", "unknown"]


def current_time():
    return datetime.now(timezone.utc).isoformat()


# --------------------------------------------------
# IN-MEMORY DATABASE
# --------------------------------------------------

organisations = {
    "hospital_1": {
        "id": "hospital_1",
        "name": "CityCare Diagnostic Centre",
        "domain": "hospital",
        "location": "Maisammaguda, Hyderabad",
    },
    "hospital_2": {
        "id": "hospital_2",
        "name": "HealthFirst Diagnostic Centre",
        "domain": "hospital",
        "location": "Kompally, Hyderabad",
    },
    "bank_1": {
        "id": "bank_1",
        "name": "People First Bank",
        "domain": "bank",
        "location": "Hyderabad",
    },
    "college_1": {
        "id": "college_1",
        "name": "ABC College",
        "domain": "education",
        "location": "Maisammaguda, Hyderabad",
    },
}


resources = {
    "lab_machine": {
        "id": "lab_machine",
        "name": "Blood Testing Machine",
        "status": "available",
        "last_updated": current_time(),
    },
    "lab_technician": {
        "id": "lab_technician",
        "name": "Lab Technician",
        "status": "available",
        "last_updated": current_time(),
    },
    "sample_kit": {
        "id": "sample_kit",
        "name": "Sample Collection Kit",
        "status": "available",
        "last_updated": current_time(),
    },
    "verification_officer": {
        "id": "verification_officer",
        "name": "KYC Verification Officer",
        "status": "available",
        "last_updated": current_time(),
    },
    "banking_system": {
        "id": "banking_system",
        "name": "Banking Verification System",
        "status": "available",
        "last_updated": current_time(),
    },
    "department_staff": {
        "id": "department_staff",
        "name": "College Department Staff",
        "status": "available",
        "last_updated": current_time(),
    },
    "student_records": {
        "id": "student_records",
        "name": "Student Records System",
        "status": "available",
        "last_updated": current_time(),
    },
    "lab_machine_2": {
        "id": "lab_machine_2",
        "name": "Blood Testing Machine",
        "status": "available",
        "last_updated": current_time(),
    },
    "lab_technician_2": {
        "id": "lab_technician_2",
        "name": "Lab Technician",
        "status": "available",
        "last_updated": current_time(),
    },
}


services = {
    "blood_test": {
        "id": "blood_test",
        "name": "Blood Test",
        "service_type": "blood_test",
        "organisation_id": "hospital_1",
        "description": "Routine blood test at the diagnostic centre.",
        "required_resources": ["lab_machine", "lab_technician"],
        "available_slots": ["09:00", "10:00", "11:00", "14:00", "15:00"],
    },
    "sample_processing": {
        "id": "sample_processing",
        "name": "Sample Processing",
        "service_type": "sample_processing",
        "organisation_id": "hospital_1",
        "description": "Processing collected samples at the diagnostic centre.",
        "required_resources": ["lab_technician", "sample_kit"],
        "available_slots": ["09:00", "11:00", "14:00"],
    },
    "kyc_verification": {
        "id": "kyc_verification",
        "name": "KYC Verification",
        "service_type": "kyc_verification",
        "organisation_id": "bank_1",
        "description": "Customer identity verification at the bank.",
        "required_resources": ["verification_officer", "banking_system"],
        "available_slots": ["10:00", "11:00", "12:00", "14:00"],
    },
    "student_application": {
        "id": "student_application",
        "name": "Student Application Processing",
        "service_type": "student_application",
        "organisation_id": "college_1",
        "description": "Processing a student request at the college.",
        "required_resources": ["department_staff", "student_records"],
        "available_slots": ["10:00", "11:00", "13:00", "14:00"],
    },
    "blood_test_alt": {
        "id": "blood_test_alt",
        "name": "Blood Test",
        "service_type": "blood_test",
        "organisation_id": "hospital_2",
        "description": "Blood testing service at the alternative diagnostic centre.",
        "required_resources": ["lab_machine_2", "lab_technician_2"],
        "available_slots": ["09:30", "10:30", "12:00", "15:00"],
    },
}


# History, visits and notifications are temporary in-memory records.
resource_history = []
visits = []
notifications = []


# --------------------------------------------------
# WEBSOCKET CONNECTION MANAGER
# --------------------------------------------------

class ConnectionManager:

    def __init__(self):
        self.active_connections = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        disconnected = []

        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)

        for connection in disconnected:
            self.disconnect(connection)


manager = ConnectionManager()


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class ResourceStatusUpdate(BaseModel):
    status: Status


class OrganisationCreate(BaseModel):
    name: str
    domain: str
    location: str


class ResourceCreate(BaseModel):
    name: str
    status: Status = "unknown"


class ServiceCreate(BaseModel):
    name: str
    organisation_id: str
    description: str
    required_resources: List[str]
    service_type: str
    available_slots: List[str] = Field(default_factory=list)


class VisitCreate(BaseModel):
    service_id: str
    preferred_time: str
    visitor_name: str
    contact: str = ""


class ReadinessResult(BaseModel):
    service_id: str
    service_name: str
    organisation_name: str
    readiness: Literal["ready", "at_risk", "blocked"]
    can_complete_service: bool
    blockers: List[str] = Field(default_factory=list)
    unknown_resources: List[str] = Field(default_factory=list)
    checked_resources: List[Dict[str, str]] = Field(default_factory=list)
    message: str


# --------------------------------------------------
# DEPENDENCY GRAPH
# --------------------------------------------------

def build_dependency_graph():
    graph = nx.DiGraph()

    for service_id, service in services.items():
        graph.add_node(service_id, node_type="service")

        for resource_id in service["required_resources"]:
            graph.add_node(resource_id, node_type="resource")
            graph.add_edge(service_id, resource_id)

    return graph


# --------------------------------------------------
# READINESS ENGINE
# --------------------------------------------------

def evaluate_service_readiness(service_id: str) -> dict:

    service = services.get(service_id)

    if service is None:
        raise HTTPException(status_code=404, detail="Service not found")

    organisation = organisations[service["organisation_id"]]

    blockers = []
    unknown_resources = []
    checked_resources = []

    for resource_id in service["required_resources"]:

        resource = resources[resource_id]
        current_status = resource["status"]

        checked_resources.append({
            "resource_id": resource_id,
            "resource_name": resource["name"],
            "status": current_status,
        })

        if current_status == "unavailable":
            blockers.append(resource["name"])

        elif current_status == "unknown":
            unknown_resources.append(resource["name"])

    if blockers:
        readiness = "blocked"
        can_complete = False
        message = (
            "The service may not be completed because "
            "one or more required resources are unavailable."
        )

    elif unknown_resources:
        readiness = "at_risk"
        can_complete = False
        message = (
            "The service cannot yet be confirmed because "
            "some resource statuses are unknown."
        )

    else:
        readiness = "ready"
        can_complete = True
        message = (
            "All configured required resources are "
            "currently marked available."
        )

    return {
        "service_id": service_id,
        "service_name": service["name"],
        "organisation_name": organisation["name"],
        "readiness": readiness,
        "can_complete_service": can_complete,
        "blockers": blockers,
        "unknown_resources": unknown_resources,
        "checked_resources": checked_resources,
        "message": message,
    }


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to VisitReady API",
        "version": "0.4.0",
        "features": [
            "User registration and login",
            "Secure password hashing",
            "Token-based authentication",
            "Universal service configuration",
            "Resource monitoring",
            "Readiness evaluation",
            "Dependency analysis",
            "Alternative locations",
            "Alternative time slots",
            "Visit planning",
            "Notifications",
            "Resource change history",
            "WebSocket updates",
        ],
    }


# --------------------------------------------------
# ORGANISATIONS
# --------------------------------------------------

@app.get("/organisations")
def get_organisations():
    return list(organisations.values())


@app.post("/organisations")
def create_organisation(data: OrganisationCreate):

    organisation_id = "org_" + uuid4().hex[:8]

    organisation = {
        "id": organisation_id,
        **data.model_dump(),
    }

    organisations[organisation_id] = organisation

    return organisation


# --------------------------------------------------
# SERVICES
# --------------------------------------------------

@app.get("/services")
def get_services():
    return list(services.values())


@app.post("/services")
def create_service(data: ServiceCreate):

    if data.organisation_id not in organisations:
        raise HTTPException(status_code=404, detail="Organisation not found")

    for resource_id in data.required_resources:
        if resource_id not in resources:
            raise HTTPException(
                status_code=404,
                detail=f"Resource {resource_id} not found",
            )

    service_id = "service_" + uuid4().hex[:8]

    service = {
        "id": service_id,
        **data.model_dump(),
    }

    services[service_id] = service

    return service


# --------------------------------------------------
# RESOURCES
# --------------------------------------------------

@app.get("/resources")
def get_resources():
    return list(resources.values())


@app.post("/resources")
def create_resource(data: ResourceCreate):

    resource_id = "resource_" + uuid4().hex[:8]

    resource = {
        "id": resource_id,
        "name": data.name,
        "status": data.status,
        "last_updated": current_time(),
    }

    resources[resource_id] = resource

    return resource


# --------------------------------------------------
# CHECK READINESS
# --------------------------------------------------

@app.get(
    "/readiness/{service_id}",
    response_model=ReadinessResult,
)
def get_readiness(service_id: str):
    return evaluate_service_readiness(service_id)


# --------------------------------------------------
# IMPACT ANALYSIS
# --------------------------------------------------

@app.get("/impact/{resource_id}")
def get_resource_impact(resource_id: str):

    if resource_id not in resources:
        raise HTTPException(status_code=404, detail="Resource not found")

    affected_ids = [
        service_id
        for service_id, service in services.items()
        if resource_id in service["required_resources"]
    ]

    affected_services = [
        evaluate_service_readiness(service_id)
        for service_id in affected_ids
    ]

    return {
        "resource": resources[resource_id],
        "total_affected_services": len(affected_services),
        "affected_services": affected_services,
    }


# --------------------------------------------------
# RESOURCE CHANGE HISTORY
# --------------------------------------------------

@app.get("/history")
def get_resource_history():
    return list(reversed(resource_history))


@app.get("/history/{resource_id}")
def get_resource_history_by_id(resource_id: str):

    if resource_id not in resources:
        raise HTTPException(status_code=404, detail="Resource not found")

    return [
        item
        for item in reversed(resource_history)
        if item["resource_id"] == resource_id
    ]


# --------------------------------------------------
# UPDATE RESOURCE STATUS
# --------------------------------------------------

@app.patch("/resources/{resource_id}/status")
async def update_resource_status(
    resource_id: str,
    update: ResourceStatusUpdate,
):

    if resource_id not in resources:
        raise HTTPException(status_code=404, detail="Resource not found")

    resource = resources[resource_id]
    old_status = resource["status"]
    new_status = update.status
    updated_at = current_time()

    resource["status"] = new_status
    resource["last_updated"] = updated_at

    history_record = {
        "id": str(uuid4()),
        "resource_id": resource_id,
        "resource_name": resource["name"],
        "old_status": old_status,
        "new_status": new_status,
        "updated_at": updated_at,
    }

    resource_history.append(history_record)

    affected_services = []

    for service_id, service in services.items():

        if resource_id in service["required_resources"]:
            result = evaluate_service_readiness(service_id)
            affected_services.append(result)

    event = {
        "event": "resource_status_changed",
        "resource": resource,
        "history": history_record,
        "affected_services": affected_services,
        "timestamp": updated_at,
    }

    for visit in visits:

        if visit["service_id"] in [
            item["service_id"] for item in affected_services
        ]:

            notification = {
                "id": str(uuid4()),
                "visit_id": visit["id"],
                "service_id": visit["service_id"],
                "message": (
                    f"A resource affecting {visit['service_name']} "
                    f"has changed status to {new_status}."
                ),
                "created_at": updated_at,
                "read": False,
            }

            notifications.append(notification)

    await manager.broadcast(event)

    return {
        "message": "Resource status updated successfully",
        "resource": resource,
        "history": history_record,
        "total_affected_services": len(affected_services),
        "affected_services": affected_services,
    }


# --------------------------------------------------
# ALTERNATIVE LOCATIONS AND TIME SLOTS
# --------------------------------------------------

@app.get("/alternatives/{service_id}")
def get_alternatives(service_id: str):

    original_service = services.get(service_id)

    if original_service is None:
        raise HTTPException(status_code=404, detail="Service not found")

    alternatives = []

    for candidate in services.values():

        if candidate["id"] == service_id:
            continue

        if candidate["service_type"] != original_service["service_type"]:
            continue

        readiness = evaluate_service_readiness(candidate["id"])

        if readiness["readiness"] != "ready":
            continue

        organisation = organisations[candidate["organisation_id"]]

        alternatives.append({
            "service_id": candidate["id"],
            "service_name": candidate["name"],
            "organisation": organisation["name"],
            "organisation_id": organisation["id"],
            "location": organisation.get("location", "Not specified"),
            "readiness": readiness["readiness"],
            "available_times": candidate.get("available_slots", []),
        })

    return {
        "requested_service": original_service["name"],
        "total_alternatives": len(alternatives),
        "alternatives": alternatives,
    }


@app.get("/alternatives/{service_id}/times")
def get_alternative_times(service_id: str):

    if service_id not in services:
        raise HTTPException(status_code=404, detail="Service not found")

    readiness = evaluate_service_readiness(service_id)

    if readiness["readiness"] != "ready":
        return {
            "service_id": service_id,
            "readiness": readiness["readiness"],
            "available_times": [],
            "message": "Service is not currently confirmed as ready.",
        }

    return {
        "service_id": service_id,
        "readiness": readiness["readiness"],
        "available_times": services[service_id].get("available_slots", []),
        "message": "Configured time slots for this demo service.",
    }


# --------------------------------------------------
# VISIT PLANNING
# --------------------------------------------------

@app.post("/visits")
def create_visit(data: VisitCreate):

    service = services.get(data.service_id)

    if service is None:
        raise HTTPException(status_code=404, detail="Service not found")

    readiness = evaluate_service_readiness(data.service_id)

    if readiness["readiness"] != "ready":
        raise HTTPException(
            status_code=409,
            detail={
                "message": "This service is not currently confirmed as ready.",
                "readiness": readiness,
            },
        )

    if data.preferred_time not in service.get("available_slots", []):
        raise HTTPException(
            status_code=400,
            detail="Selected time is not in the configured time slots.",
        )

    visit = {
        "id": "visit_" + uuid4().hex[:8],
        "service_id": service["id"],
        "service_name": service["name"],
        "organisation_id": service["organisation_id"],
        "organisation_name": organisations[service["organisation_id"]]["name"],
        "visitor_name": data.visitor_name,
        "contact": data.contact,
        "preferred_time": data.preferred_time,
        "status": "planned",
        "created_at": current_time(),
    }

    visits.append(visit)

    notifications.append({
        "id": str(uuid4()),
        "visit_id": visit["id"],
        "service_id": service["id"],
        "message": f"Your visit for {service['name']} has been planned.",
        "created_at": current_time(),
        "read": False,
    })

    return {
        "message": "Visit planned successfully",
        "visit": visit,
    }


@app.get("/visits")
def get_visits():
    return list(reversed(visits))


# --------------------------------------------------
# NOTIFICATIONS
# --------------------------------------------------

@app.get("/notifications")
def get_notifications():
    return list(reversed(notifications))


@app.patch("/notifications/{notification_id}/read")
def mark_notification_read(notification_id: str):

    for notification in notifications:

        if notification["id"] == notification_id:
            notification["read"] = True
            return notification

    raise HTTPException(status_code=404, detail="Notification not found")


# --------------------------------------------------
# REAL-TIME WEBSOCKET
# --------------------------------------------------

@app.websocket("/ws/updates")
async def websocket_updates(websocket: WebSocket):

    await manager.connect(websocket)

    try:
        while True:
            await websocket.receive_text()

    except WebSocketDisconnect:
        manager.disconnect(websocket)
