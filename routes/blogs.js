const express = require('express');
const Blog = require('../models/Blog');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Protect all blog routes
router.use(authenticateToken);

// READ - Get only logged-in user's blogs
router.get('/', async (req, res) => {
    try {
        const blogs = await Blog.find({
            user: req.user.userId
        }).sort({ createdAt: -1 });

        res.json({ blogs });

    } catch (error) {
        console.error('Fetch Blogs Error:', error);
        res.status(500).json({
            message: 'Failed to fetch blogs'
        });
    }
});

// CREATE - Create a new blog
router.post('/create', async (req, res) => {
    try {
        const { title, content, author } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: 'Title and content are required'
            });
        }

        const newBlog = new Blog({
            title,
            content,
            author: author || 'User',
            user: req.user.userId
        });

        await newBlog.save();

        res.status(201).json({
            message: 'Blog created successfully!',
            blog: newBlog
        });

    } catch (error) {
        console.error('Create Blog Error:', error);
        res.status(500).json({
            message: 'Failed to create blog'
        });
    }
});

// READ - Get individual blog
router.get('/:id', async (req, res) => {
    try {
        const blog = await Blog.findOne({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!blog) {
            return res.status(404).json({
                message: 'Blog not found'
            });
        }

        res.json(blog);

    } catch (error) {
        console.error('Fetch Blog Details Error:', error);
        res.status(500).json({
            message: 'Failed to fetch blog details'
        });
    }
});

// UPDATE - Edit own blog
router.put('/:id', async (req, res) => {
    try {
        const { title, content, author } = req.body;

        const updatedBlog = await Blog.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.userId
            },
            { title, content, author },
            { new: true, runValidators: true }
        );

        if (!updatedBlog) {
            return res.status(404).json({
                message: 'Blog not found'
            });
        }

        res.json({
            message: 'Blog updated successfully!',
            blog: updatedBlog
        });

    } catch (error) {
        console.error('Update Blog Error:', error);
        res.status(500).json({
            message: 'Failed to update blog'
        });
    }
});

// DELETE - Delete own blog
router.delete('/:id', async (req, res) => {
    try {
        const deletedBlog = await Blog.findOneAndDelete({
            _id: req.params.id,
            user: req.user.userId
        });

        if (!deletedBlog) {
            return res.status(404).json({
                message: 'Blog not found'
            });
        }

        res.json({
            message: 'Blog deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Blog Error:', error);
        res.status(500).json({
            message: 'Failed to delete blog'
        });
    }
});

module.exports = router;