import React, { useState, useEffect, useContext, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from '../config/axios';
import { initializeSocket, receiveMessage, sendMessage } from '../config/socket';
import { UserContext } from '../context/user.context';

const Project = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useContext(UserContext);

    // This handles cases where the user might refresh the page and lose location.state
    if (!location.state?.project) {
        useEffect(() => {
            navigate('/');
        }, [navigate]);
        return <div className="h-screen w-screen flex items-center justify-center">Redirecting...</div>;
    }

    const { project } = location.state;

    // States for UI components
    const [isSidePanelOpen, setSidePanel] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    
    // States for data
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [isLoadingMessages, setIsLoadingMessages] = useState(true);

    const messageBox = useRef(null);

    // Fetch data and initialize socket on component mount
    useEffect(() => {
        axios.get(`/project/${project._id}/messages`)
            .then(res => {
                setMessages(res.data.messages || []);
            })
            .catch(err => {
                console.error("Error fetching chat history:", err);
            })
            .finally(() => {
                setIsLoadingMessages(false);
            });

        axios.get('/user/all')
            .then((res) => {
                setUsers(res.data.users || []);
            })
            .catch((err) => {
                console.error('Error fetching users:', err);
            });

        initializeSocket(project._id);
        
        // This listener handles new user messages and the initial "Thinking..." placeholder
        receiveMessage('project-message', (newMessage) => {
            setMessages((prevMessages) => [...prevMessages, newMessage]);
        });

        // --- THIS IS THE UPDATE ---
        // This new listener handles the final AI response, replacing the placeholder.
        receiveMessage('update-ai-message', ({ placeholderId, finalMessage }) => {
            setMessages((prevMessages) =>
                prevMessages.map(msg =>
                    msg._id === placeholderId ? finalMessage : msg
                )
            );
        });

    }, [project._id]);

    // Effect to auto-scroll to the bottom of the chat box
    useEffect(() => {
        if (messageBox.current) {
            messageBox.current.scrollTop = messageBox.current.scrollHeight;
        }
    }, [messages]);
    
    // The 'send' function is correct and unchanged.
    const send = (e) => {
        e.preventDefault(); 
        if (!message.trim()) return;
        sendMessage('project-message', { content: message });
        setMessage(''); 
    };
    
    // These functions are preserved as requested and are unchanged.
    const AddCollaborator = (e) => {
        e.preventDefault();
        axios.put('/project/add-user', {
                projectId: project._id,
                users: selectedUserIds
            })
            .then(res => {
                console.log(res.data);
                setIsModalOpen(false);
                setSelectedUserIds([]);
            })
            .catch(err => console.error(err));
    };

    const handleUserToggle = (id) => {
        setSelectedUserIds(prev =>
            prev.includes(id) ? prev.filter(userId => userId !== id) : [...prev, id]
        );
    };

    return (
        <main className="h-screen w-screen flex bg-gray-50">
            <section className="left flex flex-col h-full w-full md:w-2/3 lg:w-3/4 bg-white border-r">
                {/* --- HEADER is preserved and unchanged --- */}
                <header className="flex justify-between items-center p-3 px-4 w-full bg-gray-100 border-b">
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate(-1)} className="p-1 hover:bg-gray-200 rounded-full">
                            <i className="ri-arrow-left-line text-xl"></i>
                        </button>
                        <h1 className="text-lg font-semibold">{project.name}</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setIsModalOpen(true)} className="px-3 py-1.5 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600">
                            Add Collaborator
                        </button>
                        <button onClick={() => setSidePanel(!isSidePanelOpen)} className="p-1 hover:bg-gray-200 rounded-full">
                           <i className="ri-account-circle-line text-2xl"></i>
                        </button>
                    </div>
                </header>

                <div className="conversation-area flex-grow flex flex-col">
                    <div ref={messageBox} className="messagebox flex-grow flex flex-col gap-3 p-4 overflow-y-auto">
                        {isLoadingMessages && (
                            <div className="text-center p-4 text-gray-500">Loading messages...</div>
                        )}
                        {messages.map((msg, index) => {
                            const isSender = msg.sender?._id === user._id;
                            const isAI = msg.isAIMessage;
                            // --- THIS IS THE UPDATE ---
                            // Check if the message is the "Thinking..." placeholder
                            const isThinking = isAI && msg.content === 'Thinking...';
                            
                            const messageClasses = `max-w-xs md:max-w-md flex flex-col p-2 px-3 w-fit rounded-b-xl text-sm shadow-sm ${
                                isSender
                                ? 'ml-auto bg-blue-500 text-white rounded-tl-xl'
                                : isAI
                                ? 'bg-indigo-100 text-gray-800 border border-indigo-200 rounded-tr-xl'
                                : 'bg-gray-200 text-black rounded-tr-xl'
                            } ${isThinking ? 'animate-pulse' : ''}`; // Apply pulse animation if it's thinking

                            return (
                                <div key={msg._id || index} className={messageClasses}>
                                    {!isSender && (
                                        <small className={`font-bold text-xs mb-1 ${isAI ? 'text-indigo-600' : 'text-gray-600'}`}>
                                            {isAI ? 'Gemini AI' : msg.sender?.name || 'Unknown User'}
                                        </small>
                                    )}
                                    <p className="break-words">{msg.content}</p>
                                </div>
                            );
                        })}
                    </div>

                    {/* --- INPUT FIELD is preserved and unchanged --- */}
                    <form onSubmit={send} className="inputField w-full flex items-center bg-gray-100 border-t p-2">
                         <input
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            type="text"
                            placeholder="Type a message or @ai to ask a question..."
                            className="flex-grow p-2 bg-white rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                        />
                        <button type="submit" className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition">
                            Send
                        </button>
                    </form>
                </div>

                {/* --- MODAL FOR ADDING COLLABORATOR is preserved and unchanged --- */}
                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
                        <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm">
                            <h3 className="text-xl font-semibold mb-4">Add Collaborators</h3>
                            <form onSubmit={AddCollaborator}>
                                <div className="user-list max-h-60 overflow-y-auto mb-4 space-y-2">
                                    {users.map(u => (
                                        <div key={u._id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100">
                                            <label htmlFor={u._id} className="cursor-pointer">{u.name}</label>
                                            <input
                                                id={u._id}
                                                type="checkbox"
                                                checked={selectedUserIds.includes(u._id)}
                                                onChange={() => handleUserToggle(u._id)}
                                                className="form-checkbox h-5 w-5 text-blue-600"
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-end gap-2">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
                                    <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-md">Add</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </section>
        </main>
    );
};

export default Project;