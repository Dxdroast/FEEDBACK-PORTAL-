const { useState, useEffect, useRef } = React;

// Chatbot Components
const ChatbotSubmitter = (props) => {
    useEffect(() => {
        const { steps, addSubmission } = props;
        
        // Map chatbot steps to the addSubmission function structure
        const submissionData = {
            type: steps.type_options.value,
            category: steps.category_options.value,
            priority: steps.priority_options.value,
            title: steps.title.value,
            description: steps.description.value,
            name: steps.name.value,
            email: steps.email.value,
            phone: 'N/A (via Chatbot)', 
            attachments: []
        };

        // Call the main submission handler
        addSubmission(submissionData);

        // Trigger the next step (success message)
        props.triggerNextStep({ trigger: 'success' });
    }, []);

    return <div>Processing Submission...</div>;
};

// Define the Chatbot's Conversation Flow (Steps)
const chatbotSteps = (addSubmission) => [
    {
        id: '1',
        message: 'Hello! I\'m your Feedback Assistant. Would you like to submit Feedback or a Complaint?',
        trigger: 'type_options',
    },
    {
        id: 'type_options',
        options: [
            { value: 'feedback', label: 'Feedback (👍)', trigger: 'ask_category' },
            { value: 'complaint', label: 'Complaint (⚠️)', trigger: 'ask_category' },
        ],
    },
    {
        id: 'ask_category',
        message: 'What category does this fall under?',
        trigger: 'category_options',
    },
    {
        id: 'category_options',
        options: [
            { value: 'Technical Issues', label: 'Technical Issues', trigger: 'ask_priority' },
            { value: 'Feature Request', label: 'Feature Request', trigger: 'ask_priority' },
            { value: 'Customer Service', label: 'Customer Service', trigger: 'ask_priority' },
            { value: 'Billing & Payments', label: 'Billing & Payments', trigger: 'ask_priority' },
            { value: 'Other', label: 'Other', trigger: 'ask_priority' },
        ],
    },
    {
        id: 'ask_priority',
        message: 'What priority level should this be?',
        trigger: 'priority_options',
    },
    {
        id: 'priority_options',
        options: [
            { value: 'low', label: 'Low', trigger: 'ask_title' },
            { value: 'medium', label: 'Medium', trigger: 'ask_title' },
            { value: 'high', label: 'High', trigger: 'ask_title' },
            { value: 'critical', label: 'Critical', trigger: 'ask_title' },
        ],
    },
    {
        id: 'ask_title',
        message: 'Please give your submission a short title.',
        trigger: 'title',
    },
    {
        id: 'title',
        user: true,
        validator: (value) => value.length > 5 ? true : 'Title must be more than 5 characters.',
        trigger: 'ask_description',
    },
    {
        id: 'ask_description',
        message: 'Now, please describe the issue/suggestion in detail.',
        trigger: 'description',
    },
    {
        id: 'description',
        user: true,
        validator: (value) => value.length > 10 ? true : 'Description must be more than 10 characters.',
        trigger: 'ask_name',
    },
    {
        id: 'ask_name',
        message: 'Please enter your Full Name.',
        trigger: 'name',
    },
    {
        id: 'name',
        user: true,
        trigger: 'ask_email',
    },
    {
        id: 'ask_email',
        message: 'Finally, please enter your Email Address.',
        trigger: 'email',
    },
    {
        id: 'email',
        user: true,
        validator: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? true : 'Please enter a valid email.',
        trigger: 'confirm',
    },
    {
        id: 'confirm',
        message: 'Review: Type: {type_options}, Title: {title}. Ready to submit?',
        trigger: 'confirm_options',
    },
    {
        id: 'confirm_options',
        options: [
            { value: 'yes', label: 'Yes, Submit', trigger: 'submit_feedback' },
            { value: 'no', label: 'No, Start Over', trigger: '1' },
        ],
    },
    {
        id: 'submit_feedback',
        component: <ChatbotSubmitter addSubmission={addSubmission} />,
        waitAction: true,
        end: true,
    },
    {
        id: 'success',
        message: 'Success! Your submission has been received. Thank you!',
        end: true,
    },
];

// Define Chatbot Theme
const chatbotTheme = {
    background: '#F0F4F8',
    headerBgColor: '#1050A0',
    headerFontColor: '#fff',
    headerFontSize: '18px',
    botBubbleColor: '#1050A0',
    botFontColor: '#fff',
    userBubbleColor: '#fff',
    userFontColor: '#4a4a4a',
};

// Chart Components using Chart.js
const CategoryPieChart = ({ data }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartRef.current && data.length > 0) {
            // Destroy previous chart instance if exists
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            const ctx = chartRef.current.getContext('2d');
            chartInstance.current = new window.Chart(ctx, {
                type: 'pie',
                data: {
                    labels: data.map(item => item.name),
                    datasets: [{
                        data: data.map(item => item.value),
                        backgroundColor: [
                            '#ef4444', '#22c55e', '#3b82f6', '#f59e0b', 
                            '#8b5cf6', '#14b8a6', '#64748b', '#dc2626'
                        ],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right',
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.raw || 0;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = Math.round((value / total) * 100);
                                    return `${label}: ${value} (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        }

        // Cleanup function
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [data]);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md card-shadow h-96">
            <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">Submissions by Category</h3>
            {data.length > 0 ? (
                <div className="h-80">
                    <canvas ref={chartRef}></canvas>
                </div>
            ) : (
                <div className="h-80 flex items-center justify-center">
                    <p className="text-gray-500 text-center">No data available for chart</p>
                </div>
            )}
        </div>
    );
};

const StatusBarChart = ({ data }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    useEffect(() => {
        if (chartRef.current && data.length > 0) {
            // Destroy previous chart instance if exists
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }

            const ctx = chartRef.current.getContext('2d');
            chartInstance.current = new window.Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.map(item => item.name),
                    datasets: [{
                        label: 'Submissions',
                        data: data.map(item => item.value),
                        backgroundColor: '#3b82f6',
                        borderColor: '#1d4ed8',
                        borderWidth: 1,
                        borderRadius: 4,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }

        // Cleanup function
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [data]);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md card-shadow h-96">
            <h3 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">Submissions by Status</h3>
            {data.length > 0 ? (
                <div className="h-80">
                    <canvas ref={chartRef}></canvas>
                </div>
            ) : (
                <div className="h-80 flex items-center justify-center">
                    <p className="text-gray-500 text-center">No data available for chart</p>
                </div>
            )}
        </div>
    );
};

// Main App Component
function App() {
    const [activeTab, setActiveTab] = useState('submit');
    const [submissions, setSubmissions] = useState([]);

    // Load submissions from localStorage on component mount
    useEffect(() => {
        const savedSubmissions = localStorage.getItem('feedbackSubmissions');
        if (savedSubmissions) {
            setSubmissions(JSON.parse(savedSubmissions));
        }
    }, []);

    // Save submissions to localStorage whenever submissions change
    useEffect(() => {
        localStorage.setItem('feedbackSubmissions', JSON.stringify(submissions));
    }, [submissions]);

    const addSubmission = (submission) => {
        const newSubmission = {
            ...submission,
            id: Date.now(),
            submittedAt: new Date().toISOString(),
            status: 'Open',
            priority: submission.priority || 'medium', 
            type: submission.type || 'feedback', 
            category: submission.category || 'General Inquiry',
            title: submission.title || 'No Title Provided',
            description: submission.description || 'No Description Provided',
            name: submission.name || 'Anonymous',
            email: submission.email || 'N/A',
            phone: submission.phone || 'N/A',
        };
        setSubmissions(prev => [newSubmission, ...prev]);
    };

    const updateSubmissionStatus = (id, newStatus) => {
        setSubmissions(prev => 
            prev.map(sub => 
                sub.id === id ? { ...sub, status: newStatus } : sub
            )
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            {/* Header */}
            <header className="bg-white shadow-lg border-b-4 border-indigo-600">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-6">
                        <div className="flex items-center">
                            <i className="fas fa-comment-alt text-3xl text-indigo-600 mr-3"></i>
                            <h1 className="text-3xl font-bold text-gray-900">Feedback Portal</h1>
                        </div>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setActiveTab('submit')}
                                className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 btn-hover ${
                                    activeTab === 'submit'
                                        ? 'bg-indigo-600 text-white shadow-lg'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                <i className="fas fa-plus-circle mr-2"></i>
                                Submit
                            </button>
                            <button
                                onClick={() => setActiveTab('admin')}
                                className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 btn-hover ${
                                    activeTab === 'admin'
                                        ? 'bg-indigo-600 text-white shadow-lg'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                <i className="fas fa-cog mr-2"></i>
                                Admin Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {activeTab === 'submit' ? (
                    <SubmissionForm addSubmission={addSubmission} />
                ) : (
                    <AdminDashboard 
                        submissions={submissions} 
                        onUpdateStatus={updateSubmissionStatus}
                    />
                )}
            </main>

            {/* Chatbot - Only render if Chatbot library is available */}
            {window.Chatbot && (
                <window.ThemeProvider theme={chatbotTheme}>
                    <window.Chatbot
                        headerTitle="Feedback Assistant"
                        steps={chatbotSteps(addSubmission)}
                        floating={true}
                        opened={false}
                        width="350px"
                        height="500px"
                        placeholder="Type your message..."
                        hideUserAvatar={false}
                        botAvatar="https://img.icons8.com/color/48/000000/chatbot.png"
                        userAvatar="https://img.icons8.com/color/48/000000/user.png"
                    />
                </window.ThemeProvider>
            )}
        </div>
    );
}

// Submission Form Component (same as before)
function SubmissionForm({ addSubmission }) {
    const [formData, setFormData] = useState({
        type: 'feedback',
        category: '',
        priority: 'medium',
        title: '',
        description: '',
        name: '',
        email: '',
        phone: '',
        attachments: []
    });

    const [showSuccess, setShowSuccess] = useState(false);

    const categories = [
        'Technical Issues',
        'Billing & Payments',
        'Customer Service',
        'Product Quality',
        'Website/App Issues',
        'General Inquiry',
        'Feature Request',
        'Other'
    ];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileUpload = (e) => {
        const files = Array.from(e.target.files);
        setFormData(prev => ({
            ...prev,
            attachments: files.map(file => ({
                name: file.name,
                size: file.size,
                type: file.type
            }))
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Basic validation
        if (!formData.title || !formData.description || !formData.name || !formData.email || !formData.category) {
            alert("Please fill in all required fields (Title, Description, Name, Email, Category).");
            return;
        }

        addSubmission(formData); 
        setFormData({
            type: 'feedback',
            category: '',
            priority: 'medium',
            title: '',
            description: '',
            name: '',
            email: '',
            phone: '',
            attachments: []
        });
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    return (
        <div className="max-w-4xl mx-auto">
            {/* Success Message */}
            {showSuccess && (
                <div className="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg notification">
                    <div className="flex items-center">
                        <i className="fas fa-check-circle mr-2"></i>
                        <span>Your submission has been received successfully!</span>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-xl p-8 card-shadow fade-in">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Submit Feedback or Complaint</h2>
                    <p className="text-gray-600">We value your feedback and take all complaints seriously. Please provide as much detail as possible.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Type Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Submission Type *
                        </label>
                        <div className="flex space-x-4">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="type"
                                    value="feedback"
                                    checked={formData.type === 'feedback'}
                                    onChange={handleInputChange}
                                    className="mr-2 focus-ring"
                                />
                                <i className="fas fa-thumbs-up text-green-500 mr-1"></i>
                                Feedback
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="type"
                                    value="complaint"
                                    checked={formData.type === 'complaint'}
                                    onChange={handleInputChange}
                                    className="mr-2 focus-ring"
                                />
                                <i className="fas fa-exclamation-triangle text-red-500 mr-1"></i>
                                Complaint
                            </label>
                        </div>
                    </div>

                    {/* Category and Priority Row */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category *
                            </label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleInputChange}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent form-input"
                            >
                                <option value="">Select a category</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Priority Level
                            </label>
                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent form-input"
                            >
                                <option value="low">Low - General inquiry</option>
                                <option value="medium">Medium - Standard issue</option>
                                <option value="high">High - Urgent attention needed</option>
                                <option value="critical">Critical - Immediate action required</option>
                            </select>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Subject/Title *
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                            placeholder="Brief description of your feedback or complaint"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent form-input"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Detailed Description *
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            required
                            rows="6"
                            placeholder="Please provide detailed information about your feedback or complaint..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent form-input"
                        ></textarea>
                    </div>

                    {/* Contact Information */}
                    <div className="grid md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Full Name *
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent form-input"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email Address *
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent form-input"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent form-input"
                            />
                        </div>
                    </div>

                    {/* File Attachments */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Attachments
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center file-upload-area">
                            <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-2"></i>
                            <p className="text-gray-600 mb-2">Drag and drop files here or click to browse</p>
                            <input
                                type="file"
                                multiple
                                onChange={handleFileUpload}
                                className="hidden"
                                id="file-upload"
                                accept=".pdf,.doc,.docx,.txt,.jpg,.png,.gif"
                            />
                            <label
                                htmlFor="file-upload"
                                className="cursor-pointer bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors btn-hover"
                            >
                                Choose Files
                            </label>
                            <p className="text-xs text-gray-500 mt-2">Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, GIF (Max 10MB each)</p>
                        </div>

                        {/* Display selected files */}
                        {formData.attachments.length > 0 && (
                            <div className="mt-4">
                                <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Files:</h4>
                                <div className="space-y-2">
                                    {formData.attachments.map((file, index) => (
                                        <div key={index} className="flex items-center bg-gray-50 p-2 rounded">
                                            <i className="fas fa-file text-indigo-500 mr-2"></i>
                                            <span className="text-sm">{file.name}</span>
                                            <span className="text-xs text-gray-500 ml-2">
                                                ({(file.size / 1024).toFixed(1)} KB)
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 flex items-center btn-hover"
                        >
                            <i className="fas fa-paper-plane mr-2"></i>
                            Submit {formData.type === 'feedback' ? 'Feedback' : 'Complaint'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Admin Dashboard Component
function AdminDashboard({ submissions, onUpdateStatus }) {
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Data processing for charts
    const getCategoryData = (subs) => {
        const categoryCounts = subs.reduce((acc, sub) => {
            const category = sub.category || 'General Inquiry'; 
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {});

        return Object.keys(categoryCounts).map(key => ({
            name: key,
            value: categoryCounts[key],
        }));
    };

    const getStatusData = (subs) => {
        const statusCounts = subs.reduce((acc, sub) => {
            const status = sub.status || 'Open';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});
        
        return Object.keys(statusCounts).map(key => ({
            name: key,
            value: statusCounts[key],
        }));
    };

    const categoryChartData = getCategoryData(submissions);
    const statusChartData = getStatusData(submissions);

    // Define Precautionary Measures based on data trends
    const getPrecautionaryMeasures = (subs) => {
        const precautions = [];
        
        const techIssues = subs.filter(s => s.category === 'Technical Issues').length;
        if (techIssues >= 3) {
            precautions.push(
                `**System Stability Alert:** **${techIssues}** Technical Issues reported. Prioritize a system health check and hotfixes.`
            );
        }

        const complaintCount = subs.filter(s => s.type === 'complaint').length;
        if (complaintCount >= 2) {
            precautions.push(
                `**Customer Satisfaction Warning:** **${complaintCount}** Complaints filed. Review customer service processes immediately.`
            );
        }

        const criticalOpenCount = subs.filter(s => s.status === 'Open' && s.priority === 'critical').length;
        if (criticalOpenCount > 0) {
            precautions.push(
                `**CRITICAL BACKLOG:** There are **${criticalOpenCount}** Open Critical tickets. Re-assign resources for immediate resolution.`
            );
        }
        
        return precautions;
    };

    const precautions = getPrecautionaryMeasures(submissions);

    const filteredSubmissions = submissions.filter(submission => {
        const matchesFilter = filter === 'all' || submission.status.toLowerCase() === filter.toLowerCase();
        const matchesSearch = submission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            submission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            submission.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'open': return 'bg-yellow-100 text-yellow-800';
            case 'in progress': return 'bg-blue-100 text-blue-800';
            case 'resolved': return 'bg-green-100 text-green-800';
            case 'closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'low': return 'text-green-600';
            case 'medium': return 'text-yellow-600';
            case 'high': return 'text-orange-600';
            case 'critical': return 'text-red-600';
            default: return 'text-gray-600';
        }
    };

    const getStatusIcon = (status) => {
        switch (status.toLowerCase()) {
            case 'open': return 'fas fa-clock';
            case 'in progress': return 'fas fa-spinner';
            case 'resolved': return 'fas fa-check-circle';
            case 'closed': return 'fas fa-times-circle';
            default: return 'fas fa-question-circle';
        }
    };

    const stats = {
        total: submissions.length,
        open: submissions.filter(s => s.status === 'Open').length,
        inProgress: submissions.filter(s => s.status === 'In Progress').length,
        resolved: submissions.filter(s => s.status === 'Resolved').length,
        closed: submissions.filter(s => s.status === 'Closed').length
    };

    return (
        <div className="space-y-8 fade-in">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-2">Admin Dashboard</h2>

            {/* --- Actionable Precautions --- */}
            {precautions.length > 0 && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 shadow-md">
                    <h3 className="text-xl font-bold text-red-800 flex items-center mb-3">
                        <i className="fas fa-exclamation-triangle mr-2"></i> Immediate Action Required
                    </h3>
                    <ul className="list-disc list-inside space-y-2 text-red-700">
                        {precautions.map((precaution, index) => (
                            <li key={index} className="text-sm">
                                <span dangerouslySetInnerHTML={{ __html: precaution.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            
            {/* Statistics Dashboard */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-white p-6 rounded-lg shadow-md text-center card-shadow">
                    <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                    <div className="text-sm text-gray-600">Total</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md text-center card-shadow">
                    <div className="text-2xl font-bold text-yellow-600">{stats.open}</div>
                    <div className="text-sm text-gray-600">Open</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md text-center card-shadow">
                    <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
                    <div className="text-sm text-gray-600">In Progress</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md text-center card-shadow">
                    <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
                    <div className="text-sm text-gray-600">Resolved</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md text-center card-shadow">
                    <div className="text-2xl font-bold text-gray-600">{stats.closed}</div>
                    <div className="text-sm text-gray-600">Closed</div>
                </div>
            </div>

            {/* --- Data Visualization Section --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <CategoryPieChart data={categoryChartData} />
                <StatusBarChart data={statusChartData} />
            </div>

            {/* Filters and Search */}
            <div className="bg-white p-6 rounded-lg shadow-md card-shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                    <div className="flex space-x-4">
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 form-input"
                        >
                            <option value="all">All Status</option>
                            <option value="open">Open</option>
                            <option value="in progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search submissions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 w-full md:w-64 form-input"
                        />
                        <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
                    </div>
                </div>
            </div>

            {/* Submissions List */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden card-shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-900">
                        Submissions List ({filteredSubmissions.length})
                    </h3>
                </div>

                {filteredSubmissions.length === 0 ? (
                    <div className="p-8 text-center">
                        <i className="fas fa-inbox text-4xl text-gray-300 mb-4"></i>
                        <p className="text-gray-500">
                            {submissions.length === 0 
                                ? "No submissions yet. Submit some feedback to get started!" 
                                : "No submissions found matching your criteria."}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {filteredSubmissions.map(submission => (
                            <div key={submission.id} className="p-6 hover:bg-gray-50 transition-colors">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h4 className="text-lg font-semibold text-gray-900">
                                                {submission.title}
                                            </h4>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium status-badge ${getStatusColor(submission.status)}`}>
                                                <i className={`${getStatusIcon(submission.status)} mr-1`}></i>
                                                {submission.status}
                                            </span>
                                            {submission.type === 'complaint' && (
                                                <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium status-badge">
                                                    <i className="fas fa-exclamation-triangle mr-1"></i>
                                                    Complaint
                                                </span>
                                            )}
                                        </div>

                                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-3 text-sm text-gray-600">
                                            <div>
                                                <strong>Category:</strong> {submission.category}
                                            </div>
                                            <div>
                                                <strong>Priority:</strong> 
                                                <span className={`ml-1 font-medium ${getPriorityColor(submission.priority)}`}>
                                                    {submission.priority.charAt(0).toUpperCase() + submission.priority.slice(1)}
                                                </span>
                                            </div>
                                            <div>
                                                <strong>Submitted by:</strong> {submission.name}
                                            </div>
                                            <div>
                                                <strong>Date:</strong> {new Date(submission.submittedAt).toLocaleDateString()}
                                            </div>
                                        </div>

                                        <p className="text-gray-700 mb-3 line-clamp-3">
                                            {submission.description}
                                        </p>

                                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                                            <div>
                                                <i className="fas fa-envelope mr-1"></i>
                                                {submission.email}
                                            </div>
                                            {submission.phone && submission.phone !== 'N/A' && (
                                                <div>
                                                    <i className="fas fa-phone mr-1"></i>
                                                    {submission.phone}
                                                </div>
                                            )}
                                            {submission.attachments && submission.attachments.length > 0 && (
                                                <div>
                                                    <i className="fas fa-paperclip mr-1"></i>
                                                    {submission.attachments.length} attachment(s)
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="ml-4">
                                        <select
                                            value={submission.status}
                                            onChange={(e) => onUpdateStatus(submission.id, e.target.value)}
                                            className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 form-input"
                                        >
                                            <option value="Open">Open</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                            <option value="Closed">Closed</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// Render the App
ReactDOM.render(<App />, document.getElementById('root'));