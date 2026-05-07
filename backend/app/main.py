from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas

from database import SessionLocal, engine

# Create database tables
models.Base.metadata.create_all(bind=engine)

# Create FastAPI app
app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection
def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()

# Home route
@app.get("/")
def home():

    return {
        "message": "Task Manager API Running"
    }

# Signup route
@app.post("/signup")
def signup(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=user.password,
        role=user.role
    )

    db.add(new_user)

    db.commit()

    return {
        "message": "User created"
    }

# Login route
@app.post("/login")
def login(
    user: schemas.UserLogin,
    db: Session = Depends(get_db)
):

    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    # User not found

    if not existing_user:

        return {
            "message": "User not found"
        }

    # Wrong password

    if existing_user.password != user.password:

        return {
            "message": "Wrong password"
        }

    # Login success

    return {
        "message": "Login successful",
        "user": {
            "id": existing_user.id,
            "name": existing_user.name,
            "email": existing_user.email,
            "role": existing_user.role
        }
    }

# Create task

@app.post("/tasks")
def create_task(
    task: schemas.TaskCreate,
    db: Session = Depends(get_db)
):

    new_task = models.Task(
        title=task.title,
        status=task.status,
        priority=task.priority,
        due_date=task.due_date,
        assigned_to=task.assigned_to
    )

    db.add(new_task)

    db.commit()

    return {
        "message": "Task created"
    }

# Get all tasks

@app.get("/tasks")
def get_tasks(
    db: Session = Depends(get_db)
):

    tasks = db.query(models.Task).all()

    return tasks

# Delete task

@app.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db)
):

    task = db.query(models.Task).filter(
        models.Task.id == task_id
    ).first()

    if not task:

        return {
            "message": "Task not found"
        }

    db.delete(task)

    db.commit()

    return {
        "message": "Task deleted"
    }

# Update task

@app.put("/tasks/{task_id}")
def update_task(
    task_id: int,
    updated_task: schemas.TaskCreate,
    db: Session = Depends(get_db)
):

    task = db.query(models.Task).filter(
        models.Task.id == task_id
    ).first()

    if not task:

        return {
            "message": "Task not found"
        }

    # Update all fields

    task.title = updated_task.title
    task.status = updated_task.status
    task.priority = updated_task.priority
    task.due_date = updated_task.due_date
    task.assigned_to = updated_task.assigned_to

    db.commit()

    return {
        "message": "Task updated"
    }