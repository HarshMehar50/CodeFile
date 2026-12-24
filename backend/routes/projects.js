var express = require('express');
var {
  checkId, createProject, getProjects, getProject, updateProject, deleteProject
} = require('../controllers/projectController');
var auth = require('../middleware/auth');
var router = express.Router();

// Every project route needs a logged-in user
router.use(auth);
router.param('id', checkId);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProject);
router.patch('/:id', updateProject);
router.delete('/:id', deleteProject);

module.exports = router;
