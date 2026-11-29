const express = require('express');
const Blog = require('../models/Blog');

const router = express.Router();

// READ - Get all blogs
router.get('/', async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json({ blogs });
    } catch (error) {
        console.error('Fetch Blogs Error:', error);
        res.status(500).json({
            message: 'Failed to fetch blogs',
            error: error.message
        });
    }
});

// CREATE - Create a new blog
router.post('/create', async (req, res) => {
    try {
        const { title, content, author } = req.body;

        const newBlog = new Blog({ title, content, author });
        await newBlog.save();

        res.status(201).json({
            message: 'Blog created successfully!',
            blog: newBlog
        });
    } catch (error) {
        console.error('Create Blog Error:', error);
        res.status(500).json({
            message: 'Failed to create blog',
            error: error.message
        });
    }
});

// READ - Get individual blog
router.get('/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        res.json(blog);
    } catch (error) {
        console.error('Fetch Blog Details Error:', error);
        res.status(500).json({
            message: 'Failed to fetch blog details',
            error: error.message
        });
    }
});

// UPDATE - Edit a blog
router.put('/:id', async (req, res) => {
    try {
        const { title, content, author } = req.body;

        const updatedBlog = await Blog.findByIdAndUpdate(
            req.params.id,
            { title, content, author },
            { new: true, runValidators: true }
        );

        if (!updatedBlog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        res.json({
            message: 'Blog updated successfully!',
            blog: updatedBlog
        });
    } catch (error) {
        console.error('Update Blog Error:', error);
        res.status(500).json({
            message: 'Failed to update blog',
            error: error.message
        });
    }
});

// DELETE - Delete a blog
router.delete('/:id', async (req, res) => {
    try {
        const deletedBlog = await Blog.findByIdAndDelete(req.params.id);

        if (!deletedBlog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        res.json({ message: 'Blog deleted successfully!' });
    } catch (error) {
        console.error('Delete Blog Error:', error);
        res.status(500).json({
            message: 'Failed to delete blog',
            error: error.message
        });
    }
});

module.exports = router;