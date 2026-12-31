var express = require('express');
var { signup, login, getMe } = require('../controllers/userController');
var { getLanguages } = require('../controllers/projectController');
var { runCode } = require('../controllers/runController');
var auth = require('../middleware/auth');
var runLimit = require('../middleware/runLimit');
var { loginLimit, signupLimit } = require('../middleware/authLimit');
var router = express.Router();

router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

router.post('/signup', signupLimit, signup);
router.post('/login', loginLimit, login);
router.get('/me', auth, getMe);
router.get('/languages', getLanguages);
router.post('/run', auth, runLimit, runCode);

module.exports = router;
