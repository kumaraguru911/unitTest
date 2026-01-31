from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from engine import run_tests_generator

app = FastAPI(title="PyPoint Test Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.websocket("/ws/run-tests")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    try:
        # Wait for client to send repository path
        data = await websocket.receive_json()
        action = data.get("action", "")
        repo_path = data.get("repository_path", "").strip()

        if action != "run_tests" or not repo_path:
            await websocket.send_json({
                "type": "error",
                "message": "Send { action: 'run_tests', repository_path: '/path/to/repo' } to start.",
            })
            await websocket.close()
            return

        for result in run_tests_generator(repo_path):
            await websocket.send_json(result)

    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await websocket.send_json({
                "type": "error",
                "message": str(e),
            })
        except Exception:
            pass
    finally:
        try:
            await websocket.close()
        except Exception:
            pass


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="localhost", port=8000)
