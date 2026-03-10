import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "./App.css";

function App() {

  const [darkMode, setDarkMode] = useState(false);
  const [taskInput, setTaskInput] = useState("");
  const [priority, setPriority] = useState("medium");
  const [search, setSearch] = useState("");

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved
      ? JSON.parse(saved)
      : { todo: [], progress: [], done: [] };
  });

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!taskInput) return;

    const newTask = {
      text: taskInput,
      priority: priority
    };

    setTasks({
      ...tasks,
      todo: [...tasks.todo, newTask]
    });

    setTaskInput("");
  };

  const deleteTask = (column, index) => {
    const updated = [...tasks[column]];
    updated.splice(index, 1);

    setTasks({
      ...tasks,
      [column]: updated
    });
  };

  const editTask = (column, index) => {
    const newText = prompt("Edit task:", tasks[column][index].text);

    if (!newText) return;

    const updated = [...tasks[column]];
    updated[index].text = newText;

    setTasks({
      ...tasks,
      [column]: updated
    });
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

    <div className={darkMode ? "app dark" : "app"}>

      <div className="navbar">

        🚀 Kanban Board

        <button
          className="darkToggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? "☀️ Light" : "🌙 Dark"}
        </button>

      </div>

      <div className="board">

        <div className="searchBar">

          <input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            className="clearBtn"
            onClick={() => setSearch("")}
          >
            Clear
          </button>

        </div>

        <div className="addTask">

          <input
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            placeholder="Add new task..."
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >

            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>

          </select>

          <button onClick={addTask}>
            Add
          </button>

        </div>

        <DragDropContext onDragEnd={onDragEnd}>

          <div className="columns">

            {Object.keys(tasks).map((col) => (

              <Droppable droppableId={col} key={col}>

                {(provided) => (

                  <div
                    className={`column ${col}`}
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >

                    <h2>

                      {col === "todo" && "📌 Todo"}
                      {col === "progress" && "⚡ In Progress"}
                      {col === "done" && "✅ Done"}

                      <span className="taskCount">
                        {tasks[col].length}
                      </span>

                    </h2>

                    {tasks[col]
                      .filter(task =>
                        task.text
                          .toLowerCase()
                          .includes(search.toLowerCase())
                      )
                      .map((task, index) => (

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

                            <div className="cardContent">

                              <div>

                                <span>{task.text}</span>

                                <span
                                  className={`priority ${task.priority}`}
                                >
                                  {task.priority}
                                </span>

                              </div>

                              <div>

                                <button
                                  className="editBtn"
                                  onClick={() => editTask(col, index)}
                                >
                                  ✏️
                                </button>

                                <button
                                  className="deleteBtn"
                                  onClick={() => deleteTask(col, index)}
                                >
                                  ✕
                                </button>

                              </div>

                            </div>

                          </div>

                        )}

                      </Draggable>

                    ))}

                    {tasks[col].length === 0 && (

                      <p className="emptyText">
                        ✨ No tasks yet
                      </p>

                    )}

                    {provided.placeholder}

                  </div>

                )}

              </Droppable>

            ))}

          </div>

        </DragDropContext>

      </div>

    </div>

  );

}

export default App;