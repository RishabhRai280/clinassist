from fastapi import FastAPI

app = FastAPI(
    title="Cavista Hackathon API",
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Cavista Hackathon API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
