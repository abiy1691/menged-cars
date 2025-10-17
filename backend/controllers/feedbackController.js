import Feedback from '../models/Feedback.js';
import User from '../models/User.js';
import { 
  sendEmail,
  sendNewFeedbackEmail,
  sendFeedbackResponseEmail,
  sendFeedbackStatusUpdateEmail,
  sendFeedbackEscalationEmail,
  sendFeedbackAssignmentEmail
} from '../config/email.js';

/**
 * Submit new feedback (Customer only)
 * POST /api/feedback
 */
export const submitFeedback = async (req, res) => {
    try {
        const { subject, message, category, priority, attachments, tags } = req.body;

        // Validate required fields
        if (!subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'Subject and message are required'
            });
        }

        // Create new feedback
        const feedback = new Feedback({
            customer: req.user._id,
            subject: subject.trim(),
            message: message.trim(),
            category: category || 'general',
            priority: priority || 'medium',
            attachments: attachments || [],
            tags: tags || []
        });

        await feedback.save();

        // Populate customer information for response
        await feedback.populate('customer', 'firstName lastName email phone');

        // Send notification email to admins/managers
        try {
            const admins = await User.find({ 
                role: { $in: ['admin', 'manager'] },
                isVerified: true 
            }).select('email firstName lastName');

            const emailPromises = admins.map(admin => 
                sendNewFeedbackEmail(
                    admin.email,
                    admin.firstName,
                    feedback.customer.getFullName(),
                    subject,
                    message,
                    category,
                    priority,
                    feedback._id
                )
            );

            await Promise.allSettled(emailPromises);
        } catch (emailError) {
            console.error('Failed to send feedback notification emails:', emailError);
            // Don't fail the request if email fails
        }

        res.status(201).json({
            success: true,
            message: 'Feedback submitted successfully',
            data: {
                feedback: {
                    id: feedback._id,
                    subject: feedback.subject,
                    message: feedback.message,
                    category: feedback.category,
                    priority: feedback.priority,
                    status: feedback.status,
                    customer: {
                        id: feedback.customer._id,
                        name: feedback.customer.getFullName(),
                        email: feedback.customer.email
                    },
                    createdAt: feedback.createdAt
                }
            }
        });

    } catch (error) {
        console.error('Submit feedback error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit feedback',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get all feedback (Admin/Manager only)
 * GET /api/feedback
 */
export const getAllFeedback = async (req, res) => {
    try {
        const { 
            status, 
            category, 
            priority, 
            page = 1, 
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        const filter = {};
        if (status) filter.status = status;
        if (category) filter.category = category;
        if (priority) filter.priority = priority;

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Get feedback with pagination
        const [feedback, totalCount] = await Promise.all([
            Feedback.find(filter)
                .populate('customer', 'firstName lastName email phone')
                .populate('admin', 'firstName lastName')
                .populate('escalatedBy', 'firstName lastName')
                .populate('assignedTo', 'firstName lastName')
                .populate('assignedBy', 'firstName lastName')
                .sort(sortOptions)
                .skip(skip)
                .limit(parseInt(limit)),
            Feedback.countDocuments(filter)
        ]);

        // Get statistics
        const statistics = await Feedback.getStatistics();

        res.json({
            success: true,
            message: 'Feedback retrieved successfully',
            data: {
                feedback: feedback.map(item => ({
                    id: item._id,
                    subject: item.subject,
                    message: item.message,
                    category: item.category,
                    priority: item.priority,
                    status: item.status,
                    customer: {
                        id: item.customer._id,
                        name: item.customer.getFullName(),
                        email: item.customer.email,
                        phone: item.customer.phone
                    },
                    admin: item.admin ? {
                        id: item.admin._id,
                        name: item.admin.getFullName()
                    } : null,
                    adminResponse: item.adminResponse,
                    respondedAt: item.respondedAt,
                    resolvedAt: item.resolvedAt,
                    closedAt: item.closedAt,
                    // Escalation fields
                    escalatedBy: item.escalatedBy ? {
                        id: item.escalatedBy._id,
                        name: item.escalatedBy.getFullName()
                    } : null,
                    escalatedAt: item.escalatedAt,
                    escalationReason: item.escalationReason,
                    escalationNote: item.escalationNote,
                    // Assignment fields
                    assignedTo: item.assignedTo ? {
                        id: item.assignedTo._id,
                        name: item.assignedTo.getFullName()
                    } : null,
                    assignedBy: item.assignedBy ? {
                        id: item.assignedBy._id,
                        name: item.assignedBy.getFullName()
                    } : null,
                    assignedAt: item.assignedAt,
                    assignmentNote: item.assignmentNote,
                    attachments: item.attachments,
                    tags: item.tags,
                    createdAt: item.createdAt,
                    updatedAt: item.updatedAt
                })),
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalCount / parseInt(limit)),
                    totalCount,
                    hasNext: skip + parseInt(limit) < totalCount,
                    hasPrev: parseInt(page) > 1
                },
                statistics: statistics.reduce((acc, stat) => {
                    acc[stat._id] = stat.count;
                    return acc;
                }, {})
            }
        });

    } catch (error) {
        console.error('Get all feedback error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve feedback',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};/**
 * Ge
t feedback by ID (Admin/Manager or Customer who created it)
 * GET /api/feedback/:id
 */
export const getFeedbackById = async (req, res) => {
    try {
        const { id } = req.params;

        const feedback = await Feedback.findById(id)
            .populate('customer', 'firstName lastName email phone')
            .populate('admin', 'firstName lastName')
            .populate('escalatedBy', 'firstName lastName')
            .populate('assignedTo', 'firstName lastName')
            .populate('assignedBy', 'firstName lastName');

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        // Check if user has permission to view this feedback
        const isCustomerOwner = req.user.role === 'customer' && 
                               feedback.customer._id.toString() === req.user._id.toString();
        const isAdminOrManager = ['admin', 'manager'].includes(req.user.role);

        if (!isCustomerOwner && !isAdminOrManager) {
            return res.status(403).json({
                success: false,
                message: 'You can only view your own feedback'
            });
        }

        res.json({
            success: true,
            message: 'Feedback retrieved successfully',
            data: {
                feedback: {
                    id: feedback._id,
                    subject: feedback.subject,
                    message: feedback.message,
                    category: feedback.category,
                    priority: feedback.priority,
                    status: feedback.status,
                    customer: {
                        id: feedback.customer._id,
                        name: feedback.customer.getFullName(),
                        email: feedback.customer.email,
                        phone: feedback.customer.phone
                    },
                    admin: feedback.admin ? {
                        id: feedback.admin._id,
                        name: feedback.admin.getFullName()
                    } : null,
                    adminResponse: feedback.adminResponse,
                    respondedAt: feedback.respondedAt,
                    resolvedAt: feedback.resolvedAt,
                    closedAt: feedback.closedAt,
                    // Escalation fields
                    escalatedBy: feedback.escalatedBy ? {
                        id: feedback.escalatedBy._id,
                        name: feedback.escalatedBy.getFullName()
                    } : null,
                    escalatedAt: feedback.escalatedAt,
                    escalationReason: feedback.escalationReason,
                    escalationNote: feedback.escalationNote,
                    // Assignment fields
                    assignedTo: feedback.assignedTo ? {
                        id: feedback.assignedTo._id,
                        name: feedback.assignedTo.getFullName()
                    } : null,
                    assignedBy: feedback.assignedBy ? {
                        id: feedback.assignedBy._id,
                        name: feedback.assignedBy.getFullName()
                    } : null,
                    assignedAt: feedback.assignedAt,
                    assignmentNote: feedback.assignmentNote,
                    attachments: feedback.attachments,
                    tags: feedback.tags,
                    createdAt: feedback.createdAt,
                    updatedAt: feedback.updatedAt
                }
            }
        });

    } catch (error) {
        console.error('Get feedback by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve feedback',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get customer's own feedback
 * GET /api/feedback/my-feedback
 */
export const getMyFeedback = async (req, res) => {
    try {
        const { 
            status, 
            category, 
            page = 1, 
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        const filter = { customer: req.user._id };
        if (status) filter.status = status;
        if (category) filter.category = category;

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Get feedback with pagination
        const [feedback, totalCount] = await Promise.all([
            Feedback.find(filter)
                .populate('admin', 'firstName lastName')
                .sort(sortOptions)
                .skip(skip)
                .limit(parseInt(limit)),
            Feedback.countDocuments(filter)
        ]);

        res.json({
            success: true,
            message: 'Your feedback retrieved successfully',
            data: {
                feedback: feedback.map(item => ({
                    id: item._id,
                    subject: item.subject,
                    message: item.message,
                    category: item.category,
                    priority: item.priority,
                    status: item.status,
                    admin: item.admin ? {
                        id: item.admin._id,
                        name: item.admin.getFullName()
                    } : null,
                    adminResponse: item.adminResponse,
                    respondedAt: item.respondedAt,
                    resolvedAt: item.resolvedAt,
                    closedAt: item.closedAt,
                    attachments: item.attachments,
                    tags: item.tags,
                    createdAt: item.createdAt,
                    updatedAt: item.updatedAt
                })),
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalCount / parseInt(limit)),
                    totalCount,
                    hasNext: skip + parseInt(limit) < totalCount,
                    hasPrev: parseInt(page) > 1
                }
            }
        });

    } catch (error) {
        console.error('Get my feedback error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve your feedback',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Respond to feedback (Admin/Manager only)
 * PUT /api/feedback/:id/respond
 */
export const respondToFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { response } = req.body;

        if (!response || !response.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Response is required'
            });
        }

        const feedback = await Feedback.findById(id)
            .populate('customer', 'firstName lastName email');

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        // Update feedback with response
        await feedback.respond(req.user._id, response.trim());

        // Send email notification to customer
        try {
            await sendFeedbackResponseEmail(
                feedback.customer.email,
                feedback.customer.firstName,
                feedback.subject,
                feedback.message,
                response,
                req.user.getFullName(),
                feedback._id
            );
        } catch (emailError) {
            console.error('Failed to send feedback response email:', emailError);
            // Don't fail the request if email fails
        }

        // Populate admin information for response
        await feedback.populate('admin', 'firstName lastName');

        res.json({
            success: true,
            message: 'Response sent successfully',
            data: {
                feedback: {
                    id: feedback._id,
                    subject: feedback.subject,
                    status: feedback.status,
                    adminResponse: feedback.adminResponse,
                    admin: {
                        id: feedback.admin._id,
                        name: feedback.admin.getFullName()
                    },
                    respondedAt: feedback.respondedAt,
                    updatedAt: feedback.updatedAt
                }
            }
        });

    } catch (error) {
        console.error('Respond to feedback error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to respond to feedback',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Update feedback status (Admin/Manager only)
 * PUT /api/feedback/:id/status
 */
export const updateFeedbackStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Valid status is required',
                validStatuses
            });
        }

        const feedback = await Feedback.findById(id)
            .populate('customer', 'firstName lastName email');

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        // Update status based on the new status
        const oldStatus = feedback.status;
        feedback.status = status;

        if (status === 'resolved' && oldStatus !== 'resolved') {
            feedback.resolvedAt = new Date();
        } else if (status === 'closed' && oldStatus !== 'closed') {
            feedback.closedAt = new Date();
        }

        await feedback.save();

        // Send email notification to customer if status changed significantly
        if (status === 'resolved' || status === 'closed') {
            try {
                await sendFeedbackStatusUpdateEmail(
                    feedback.customer.email,
                    feedback.customer.firstName,
                    feedback.subject,
                    status,
                    req.user.getFullName(),
                    feedback._id
                );
            } catch (emailError) {
                console.error('Failed to send status update email:', emailError);
                // Don't fail the request if email fails
            }
        }

        res.json({
            success: true,
            message: `Feedback status updated to ${status}`,
            data: {
                feedback: {
                    id: feedback._id,
                    subject: feedback.subject,
                    status: feedback.status,
                    resolvedAt: feedback.resolvedAt,
                    closedAt: feedback.closedAt,
                    updatedAt: feedback.updatedAt
                }
            }
        });

    } catch (error) {
        console.error('Update feedback status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update feedback status',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};/**
 * Esca
late feedback to manager (Admin only)
 * PUT /api/feedback/:id/escalate
 */
export const escalateFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { escalationReason, escalationNote } = req.body;

        // Only admins can escalate to managers
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only admins can escalate feedback to managers'
            });
        }

        if (!escalationReason || !escalationReason.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Escalation reason is required'
            });
        }

        const feedback = await Feedback.findById(id)
            .populate('customer', 'firstName lastName email');

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        // Update feedback with escalation information
        feedback.escalatedBy = req.user._id;
        feedback.escalatedAt = new Date();
        feedback.escalationReason = escalationReason.trim();
        feedback.escalationNote = escalationNote ? escalationNote.trim() : '';
        feedback.priority = 'high'; // Escalated feedback gets high priority
        feedback.status = 'in_progress';

        await feedback.save();

        // Notify all managers about the escalation
        try {
            const managers = await User.find({ 
                role: 'manager',
                isVerified: true 
            }).select('email firstName lastName');

            const emailPromises = managers.map(manager => 
                sendFeedbackEscalationEmail(
                    manager.email,
                    manager.firstName,
                    feedback.customer.getFullName(),
                    feedback.subject,
                    feedback.message,
                    escalationReason,
                    escalationNote,
                    req.user.getFullName(),
                    feedback._id
                )
            );

            await Promise.allSettled(emailPromises);
        } catch (emailError) {
            console.error('Failed to send escalation notification emails:', emailError);
            // Don't fail the request if email fails
        }

        // Populate escalation information for response
        await feedback.populate('escalatedBy', 'firstName lastName');

        res.json({
            success: true,
            message: 'Feedback escalated to managers successfully',
            data: {
                feedback: {
                    id: feedback._id,
                    subject: feedback.subject,
                    status: feedback.status,
                    priority: feedback.priority,
                    escalatedBy: {
                        id: feedback.escalatedBy._id,
                        name: feedback.escalatedBy.getFullName()
                    },
                    escalatedAt: feedback.escalatedAt,
                    escalationReason: feedback.escalationReason,
                    escalationNote: feedback.escalationNote,
                    updatedAt: feedback.updatedAt
                }
            }
        });

    } catch (error) {
        console.error('Escalate feedback error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to escalate feedback',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Assign feedback to admin (Manager only)
 * PUT /api/feedback/:id/assign
 */
export const assignFeedback = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminId, assignmentNote } = req.body;

        // Only managers can assign feedback
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can assign feedback to admins'
            });
        }

        if (!adminId) {
            return res.status(400).json({
                success: false,
                message: 'Admin ID is required for assignment'
            });
        }

        const [feedback, assignedAdmin] = await Promise.all([
            Feedback.findById(id).populate('customer', 'firstName lastName email'),
            User.findById(adminId)
        ]);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }

        if (!assignedAdmin || assignedAdmin.role !== 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Invalid admin ID provided'
            });
        }

        // Update feedback with assignment information
        feedback.assignedTo = adminId;
        feedback.assignedBy = req.user._id;
        feedback.assignedAt = new Date();
        feedback.assignmentNote = assignmentNote ? assignmentNote.trim() : '';
        feedback.status = 'in_progress';

        await feedback.save();

        // Send notification email to assigned admin
        try {
            await sendFeedbackAssignmentEmail(
                assignedAdmin.email,
                assignedAdmin.firstName,
                feedback.customer.getFullName(),
                feedback.subject,
                feedback.message,
                assignmentNote,
                req.user.getFullName(),
                feedback._id
            );
        } catch (emailError) {
            console.error('Failed to send assignment notification email:', emailError);
            // Don't fail the request if email fails
        }

        // Populate assignment information for response
        await feedback.populate([
            { path: 'assignedTo', select: 'firstName lastName' },
            { path: 'assignedBy', select: 'firstName lastName' }
        ]);

        res.json({
            success: true,
            message: 'Feedback assigned successfully',
            data: {
                feedback: {
                    id: feedback._id,
                    subject: feedback.subject,
                    status: feedback.status,
                    assignedTo: {
                        id: feedback.assignedTo._id,
                        name: feedback.assignedTo.getFullName()
                    },
                    assignedBy: {
                        id: feedback.assignedBy._id,
                        name: feedback.assignedBy.getFullName()
                    },
                    assignedAt: feedback.assignedAt,
                    assignmentNote: feedback.assignmentNote,
                    updatedAt: feedback.updatedAt
                }
            }
        });

    } catch (error) {
        console.error('Assign feedback error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to assign feedback',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get available admins for assignment (Manager only)
 * GET /api/feedback/available-admins
 */
export const getAvailableAdmins = async (req, res) => {
    try {
        // Only managers can view available admins
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can view available admins'
            });
        }

        const admins = await User.find({ 
            role: 'admin',
            isVerified: true 
        }).select('firstName lastName email');

        // Get workload statistics for each admin
        const adminWorkloads = await Promise.all(
            admins.map(async (admin) => {
                const [assignedCount, respondedCount] = await Promise.all([
                    Feedback.countDocuments({ 
                        assignedTo: admin._id,
                        status: { $in: ['open', 'in_progress'] }
                    }),
                    Feedback.countDocuments({ 
                        admin: admin._id,
                        respondedAt: { $exists: true }
                    })
                ]);

                return {
                    id: admin._id,
                    name: admin.getFullName(),
                    email: admin.email,
                    assignedCount,
                    respondedCount,
                    workload: assignedCount
                };
            })
        );

        res.json({
            success: true,
            message: 'Available admins retrieved successfully',
            data: {
                admins: adminWorkloads.sort((a, b) => a.workload - b.workload) // Sort by workload
            }
        });

    } catch (error) {
        console.error('Get available admins error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve available admins',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get feedback statistics (Admin/Manager only)
 * GET /api/feedback/statistics
 */
export const getFeedbackStatistics = async (req, res) => {
    try {
        const [statusStats, categoryStats, priorityStats, recentFeedback] = await Promise.all([
            // Status statistics
            Feedback.aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ]),
            // Category statistics
            Feedback.aggregate([
                {
                    $group: {
                        _id: '$category',
                        count: { $sum: 1 }
                    }
                }
            ]),
            // Priority statistics
            Feedback.aggregate([
                {
                    $group: {
                        _id: '$priority',
                        count: { $sum: 1 }
                    }
                }
            ]),
            // Recent feedback count (last 7 days)
            Feedback.countDocuments({
                createdAt: {
                    $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                }
            })
        ]);

        // Calculate response time statistics
        const responseTimeStats = await Feedback.aggregate([
            {
                $match: {
                    respondedAt: { $exists: true },
                    createdAt: { $exists: true }
                }
            },
            {
                $project: {
                    responseTime: {
                        $divide: [
                            { $subtract: ['$respondedAt', '$createdAt'] },
                            1000 * 60 * 60 // Convert to hours
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    avgResponseTime: { $avg: '$responseTime' },
                    minResponseTime: { $min: '$responseTime' },
                    maxResponseTime: { $max: '$responseTime' }
                }
            }
        ]);

        // Get escalation statistics
        const escalationStats = await Feedback.aggregate([
            {
                $match: {
                    escalatedAt: { $exists: true }
                }
            },
            {
                $group: {
                    _id: null,
                    totalEscalated: { $sum: 1 },
                    recentEscalated: {
                        $sum: {
                            $cond: [
                                {
                                    $gte: [
                                        '$escalatedAt',
                                        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        res.json({
            success: true,
            message: 'Feedback statistics retrieved successfully',
            data: {
                statusStatistics: statusStats.reduce((acc, stat) => {
                    acc[stat._id] = stat.count;
                    return acc;
                }, {}),
                categoryStatistics: categoryStats.reduce((acc, stat) => {
                    acc[stat._id] = stat.count;
                    return acc;
                }, {}),
                priorityStatistics: priorityStats.reduce((acc, stat) => {
                    acc[stat._id] = stat.count;
                    return acc;
                }, {}),
                recentFeedbackCount: recentFeedback,
                escalationStatistics: escalationStats[0] || {
                    totalEscalated: 0,
                    recentEscalated: 0
                },
                responseTimeStatistics: responseTimeStats[0] || {
                    avgResponseTime: 0,
                    minResponseTime: 0,
                    maxResponseTime: 0
                }
            }
        });

    } catch (error) {
        console.error('Get feedback statistics error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve feedback statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};