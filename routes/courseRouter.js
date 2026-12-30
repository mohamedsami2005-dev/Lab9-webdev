const express = require('express');
const router = express.Router();
const Course = require('../models/Course');

// CREATE -> POST /api/courses
router.post('/', async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ message: error.message }); // validation errors land here
  }
});

// READ ALL -> GET /api/courses   (optional filter: ?category=Design)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const courses = await Course.find(filter);
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// READ ONE -> GET /api/courses/:id
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) {
    res.status(400).json({ message: 'Invalid course id' }); // malformed ObjectId
  }
});

// UPDATE -> PUT /api/courses/:id
router.put('/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true } // return updated doc + re-check schema rules
    );
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course updated successfully', course });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE -> DELETE /api/courses/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await Course.deleteOne({ _id: req.params.id });
    // deleteOne reports deletedCount (matchedCount belongs to update operations)
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Invalid course id' });
  }
});

module.exports = router;
