var express = require('express');
var { signup, login, getMe } = require('../controllers/userController');
var { getLanguages } = require('../controllers/projectController');
var { runCode } = require('../controllers/runController');
var auth = require('../middleware/auth');
var runLimit = require('../middleware/runLimit');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', auth, getMe);
router.get('/languages', getLanguages);
router.post('/run', auth, runLimit, runCode);

module.exports = router;
