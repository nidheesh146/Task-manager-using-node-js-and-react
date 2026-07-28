import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './TaskDashboard.css';

export default function TaskDashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  
  // New Task Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // 1. Check if logged in on load
  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (!savedUser || !savedUser.token) {
      navigate('/'); // Kick them out to login if no token
    } else {
      setUser(savedUser);
      fetchTasks(savedUser.token);
    }
  }, [navigate]);

  // 2. Fetch Tasks (READ)
  const fetchTasks = async (token) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get('http://localhost:3000/api/tasks', config);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks', error);
      if(error.response && error.response.status === 401) {
        handleLogout();
      }
    }
  };

  // 3. Create Task (CREATE)
  const createTask = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const response = await axios.post('http://localhost:3000/api/tasks', { title, description }, config);
      setTasks([...tasks, response.data]);
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error('Error creating task', error);
    }
  };

  // 4. Delete Task (DELETE)
  const deleteTask = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(`http://localhost:3000/api/tasks/${id}`, config);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch (error) {
      console.error('Error deleting task', error);
    }
  };

  // 5. Toggle Task Status (UPDATE)
  const toggleStatus = async (task) => {
    try {
      const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const response = await axios.put(`http://localhost:3000/api/tasks/${task._id}`, { status: newStatus }, config);
      
      setTasks(tasks.map((t) => (t._id === task._id ? response.data : t)));
    } catch (error) {
      console.error('Error updating task', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard-container animate-fade-in">
      
      {/* Top Navbar */}
      <nav className="dash-nav glass-panel">
        <h2>✨ TaskFlow</h2>
        <div className="user-controls">
          <span>Hi, {user.name}</span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="dash-main">
        
        {/* Create Task Form */}
        <div className="create-task-box glass-panel">
          <h3>Create New Task</h3>
          <form onSubmit={createTask} className="task-form">
            <input 
              type="text" 
              placeholder="Task Title" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
            />
            <input 
              type="text" 
              placeholder="Description" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              required 
            />
            <button type="submit" className="btn-primary">Add Task</button>
          </form>
        </div>

        {/* Task List Grid */}
        <div className="task-grid">
          {tasks.length === 0 ? (
            <div className="empty-state">No tasks yet. Create one above!</div>
          ) : (
            tasks.map((task) => (
              <div key={task._id} className={`task-card glass-panel ${task.status === 'Completed' ? 'completed' : ''}`}>
                <div className="task-content">
                  <h4>{task.title}</h4>
                  <p>{task.description}</p>
                  <span className={`status-badge ${task.status.toLowerCase().replace(' ', '-')}`}>
                    {task.status}
                  </span>
                </div>
                <div className="task-actions">
                  <button onClick={() => toggleStatus(task)} className="btn-toggle">
                    {task.status === 'Completed' ? 'Undo' : 'Complete'}
                  </button>
                  <button onClick={() => deleteTask(task._id)} className="btn-delete">
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </main>
    </div>
  );
}
