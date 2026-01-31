from fastapi import FastAPI, WebSocket
from engine import run_tests_generator

app = FastAPI()

@app.websocket("/ws/run-tests")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    # Path to the repo you want to test
    repo_path = "./mock_repo" 
    
    for result in run_tests_generator(repo_path):
        await websocket.send_json(result)
    
    await websocket.close()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)