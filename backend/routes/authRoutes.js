
const express=require('express');
const routes=express.Router();

const authController=require('../controller/authController');
const verifyToken = require('../middleware/verifyToken');

routes.post('/register',authController.register);
routes.post('/login',authController.login);


routes.get('/verify', verifyToken, (req, res) => {
  res.json({
    message: "Welcome to dashboard",
    user: req.user // decoded token data
  });
});

module.exports=routes;