import { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "./App.css";

function App() {

  const [tasks, setTasks] = useState(() => {
  const saved = localStorage.getItem("tasks");
  return saved
    ? JSON.parse(saved)
    : { todo: [], progress: [], done: [] };
});

  const [taskInput, setTaskInput] = useState("");
  const addTask = () => {
    if (!taskInput) return;

    setTasks({
      ...tasks,
      todo: [...tasks.todo, taskInput]
    });

    setTaskInput("");
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const sourceCol = result.source.droppableId;
    const destCol = result.destination.droppableId;

    const sourceTasks = [...tasks[sourceCol]];
    const [movedTask] = sourceTasks.splice(result.source.index, 1);

    const destTasks = [...tasks[destCol]];
    destTasks.splice(result.destination.index, 0, movedTask);

    setTasks({
      ...tasks,
      [sourceCol]: sourceTasks,
      [destCol]: destTasks
    });
  };

  return (
    <div className="board">
      <h1>Kanban Board</h1>

      <div className="addTask">
        <input
          value={taskInput}
          onChange={(e) => setTaskInput(e.target.value)}
          placeholder="Enter task..."
        />
        <button onClick={addTask}>Add</button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="columns">

          {Object.keys(tasks).map((col) => (
            <Droppable droppableId={col} key={col}>
              {(provided) => (
                <div
                  className="column"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <h2>{col.toUpperCase()}</h2>

                  {tasks[col].map((task, index) => (
                    <Draggable
                      key={col + index}
                      draggableId={col + index}
                      index={index}
                    >
                      {(provided) => (
                        <div
                          className="card"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <div style={{display:"flex",justifyContent:"space-between"}}>
  <span>{task}</span>
  <button
    onClick={() => {
      const newTasks = [...tasks[col]];
      newTasks.splice(index,1);

      setTasks({
        ...tasks,
        [col]: newTasks
      });
    }}
    style={{
      background:"red",
      border:"none",
      color:"white",
      borderRadius:"4px",
      cursor:"pointer"
    }}
  >
    X
  </button>
</div>
                        </div>
                      )}
                    </Draggable>
                  ))}

                  {provided.placeholder}

                </div>
              )}
            </Droppable>
          ))}

        </div>
      </DragDropContext>

    </div>
  );
}

export default App;