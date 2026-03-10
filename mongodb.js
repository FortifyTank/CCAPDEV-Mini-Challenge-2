const express = require('express');
const { engine } = require('express-handlebars');
const mongoose = require('mongoose');
const User = require('./models/User');

const app = express();

// -------------------------------------------------------
// Middleware
// -------------------------------------------------------
app.use(express.urlencoded({ extended: true }));

// -------------------------------------------------------
// View Engine Setup
// -------------------------------------------------------
app.engine('hbs', engine({
  extname: '.hbs',
  defaultLayout: 'main',
}));
app.set('view engine', 'hbs');
app.set('views', './views');

// -------------------------------------------------------
// Database Connection
// -------------------------------------------------------
// Replace the string below with your MongoDB Atlas connection string.
// Atlas > Clusters > Connect > Drivers > Copy the connection string
// It looks like: mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/mini-challenge-2
const MONGO_URI = 'mongodb://playofgamer11_db_user:yabeXdhXoPZednAv@ac-vgmgrnr-shard-00-00.yvociv5.mongodb.net:27017,ac-vgmgrnr-shard-00-01.yvociv5.mongodb.net:27017,ac-vgmgrnr-shard-00-02.yvociv5.mongodb.net:27017/?ssl=true&replicaSet=atlas-7lqni9-shard-0&authSource=admin&appName=Machine-Project-2';
// This is the URI, which basically allows us to access the MopngoDB Atlas cluster. It contains the username, password, and cluster information.
// the SRV string won't work because it requires the dns module, which is not supported in this environment. So we use the standard connection string format instead.
// The standard string contains the primary and secondary servers of the cluster which allows us to connect to the database without the need for DNS resolution.


mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => console.error('MongoDB connection error:', err));

// -------------------------------------------------------
// Seed Route (for testing - creates a sample user)
// Visit: http://localhost:3000/seed
// -------------------------------------------------------
app.get('/seed', async (req, res) => {
  await User.deleteMany({});
  await User.create({
    firstName: 'Juan',
    lastName:  'Dela Cruz',
    email:     'juan@example.com',
    phone:     '09171234567',
    birthdate: '1999-06-15',
    username:  'juandc',
    password:  'password123',
    street:    '123 Rizal Street',
    city:      'Manila',
    province:  'Metro Manila',
    zip:       '1000',
  });
  res.send('Seeded! Go to <a href="/edit-profile/juandc">/edit-profile/juandc</a>');
});

// -------------------------------------------------------
// TO DO: GET Route — Display the edit profile form
// -------------------------------------------------------
// Requirements:
// 1. Create a GET route for /edit-profile/:username
// 2. Use User.findOne() to find the user by username
// 3. Render the 'partials/edit-profile' view and pass the user object
//
app.get('/edit-profile/:username', async (req, res) => {  // this will trigger when we visit /edit-profile/juandc for example.
  try {
    const user = await User.findOne({ username: req.params.username }).lean();    //search in database for user with username from URL parameter and convert it to plain JavaScript object
    if (!user) {
      return res.status(404).send('<h2>Error: User not found</h2>'); // if no user found in bd, send error message instead of crashing the server
    }
    res.render('partials/edit-profile', { user: user }); //we use the template sir gave then combine it with the data from the database to render the edit profile page
  } catch (error) {
    console.error(error);
    res.status(500).send('<h2>Server Error</h2>'); //If all else fails, catch the error and send a generic server error message instead of crashing the server
  }
});
// Slight modification from the given get route. I added .Lean() to the query result to convert the Mongoose document into a plain JavaScript object. 
// This allows us to access the user properties directly in the Handlebars template without needing to use .toObject() or .toJSON().





// -------------------------------------------------------
// TO DO: POST Route — Save the updated profile
// -------------------------------------------------------
// Requirements:
// 1. Create a POST route for /edit-profile/:username
// 2. Use User.findOneAndUpdate() to update the user document
// 3. Redirect back to the edit profile page after saving
//
app.post('/edit-profile/:username', async (req, res) => { // this will trigger when we submit the form on the edit profile page
  try {
    await User.findOneAndUpdate(                            // find user then update data
      { username: req.params.username },                    // find user by username from URL parameter
      req.body,                                             // update user with data from form submission (req.body contains the form data)
      { new: true }                                         // return the updated user when we get back to edit profile (since we are redirecting back to the edit profile page, we want to see the updated data there)                  
    );
    res.redirect('/edit-profile/' + req.params.username);   // after updating, redirect back to the edit profile page for the same user
  } catch (error) {
    console.error(error);
    res.status(500).send('<h2>Server Error, Profile was not saved </h2>'); //If all else fails, catch the error and send a generic server error message instead of crashing the server
  }
});


// -------------------------------------------------------
// Start Server
// -------------------------------------------------------
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
