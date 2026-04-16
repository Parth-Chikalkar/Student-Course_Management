const express = require('express');
const mysql = require('mysql2');
const { dbConnect } = require('./Utilities/dbConnect');
const cookieParser = require('cookie-parser');
const app = express();
const port = 3000;  
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
const con = dbConnect();

const authenticate  = ( req,res, next)=>{
    const cookie = req.cookies.LoggedIn;
    const role = req.cookies.role;
    if(cookie && role){
        next();
    }
    else{
        res.redirect('/login');
    }
}



app.get('/',authenticate,(req,res)=>{
    const username = req.cookies.username;
    res.render('home.ejs', { username });
})
//==================Login Route ==================//
app.get('/login',(req,res)=>{
   res.render('login.ejs');
})

app.post('/login', (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (username === 'admin' && password === 'admin123' && role === 'admin') {
            res.cookie("LoggedIn", "true", { httpOnly: true });
            res.cookie("username", username, { httpOnly: true });
            res.cookie("role", "admin", { httpOnly: true });

            return res.redirect('/');
        }

        if (role === 'student' && password === 'student123') {

            const query = "SELECT Name FROM STUDENT WHERE PRN = ?";

            con.query(query, [username], (err, result) => {

 
                if (err) {
                    console.log("DB Error:", err);
                    return res.status(500).send("Database error");
                }


                if (result.length === 0) {
                    return res.send("Student not found");
                }

                res.cookie("LoggedIn", "true", { httpOnly: true });
                res.cookie("username", username, { httpOnly: true });
                res.cookie("role", "student", { httpOnly: true });

                return res.redirect('/');
            });

            return; 
        }

   
        return res.send('Invalid credentials. Please try again.');

    } catch (error) {
        console.log('Error during login:', error);
        return res.status(500).send('An error occurred during login.');
    }
});

//==================================================================Admin Functionalites ==============================================//

//==================Add a Student ==================//
app.get('/admin/add-student',authenticate,(req,res)=>{
    res.render('add-student.ejs');
})

app.post('/admin/add-student',authenticate,(req,res)=>{
    try {
        const {PRN , name, age, email} = req.body;
        
        const query = "INSERT INTO STUDENT (PRN , NAME , AGE , EMAIL ) VALUES (?, ?, ?, ?)";
        con.query(query,[PRN ,name , age ,email],(err,result)=>{
            if(err){
                res.status(500).send(err.message);

            }
            else{
                console.log('Student added successfully!');
                res.redirect('/');

            }
        })

        
    } catch (error) {
        console.log('Error adding student:', error);
        res.status(500).send('An error occurred while adding the student. Please try again later.');
             
    }
})

//==================View All Students ==================//
app.get('/admin/view-students',authenticate,(req,res)=>{
    try {
        const query = "SELECT * FROM STUDENT";
        con.query(query,(err,rs)=>{
            if(err){
                req.status(500).send(err.message);
            }
            else{
                
                res.render('view-students.ejs',{students: rs});
                

            }
        })
    } catch (error) {
        console.log('Error viewing students:', error);
        res.status(500).send('An error occurred while fetching student data. Please try again later.');
    }
})
//==================Delete a Student ==================//
app.post('/admin/delete-student/:PRN',authenticate,(req,res)=>{
    try {
        const PRN = req.params.PRN;
        const query = "DELETE FROM STUDENT WHERE PRN = ?";
        con.query(query,[PRN],(err,result)=>{
            if(err){
                res.status(500).send(err.message);

            }
            else{
                console.log('Student deleted successfully!');
                res.redirect('/');

            }
        })

    } catch (error) {
        console.log('Error deleting student:', error);
        res.status(500).send('An error occurred while deleting the student. Please try again later.');
    }
})

//==================Edit a Student ==================//
app.get('/admin/edit-student/:PRN',authenticate,(req,res)=>{
    try {
        const PRN = req.params.PRN;
        const query = "SELECT * FROM STUDENT WHERE PRN = ?";
        con.query(query,[PRN],(err,rs)=>{
            if(err){
                res.status(500).send(err.message);
            }
            else{
                res.render('edit-student.ejs',{student: rs[0]});
            }
        })
    } catch (error) {
        
    }
})

app.post('/admin/edit-student/:PRN',authenticate,(req,res)=>{
    try {
        const {PRN} = req.params;
        const {name, age, email} = req.body;
        console.log(PRN, name, age, email);
        const query = `UPDATE STUDENT 
SET NAME = ? , email = ? , age = ? 
WHERE PRN = ?;`

 con.query(query,[name, email, age, PRN],(err,result)=>{
    if(err){
        res.status(500).send(err.message);

    }
    else{
        console.log('Student details updated successfully!');
        res.redirect('/');
    }
 })

        
    } catch (error) {
        console.log('Error editing student:', error);
        res.status(500).send('An error occurred while editing the student. Please try again later.');

    }
})

//========================================Course Management Routes ===================================================//

//==================Add a Course ==================//
app.get('/admin/add-course',authenticate,(req,res)=>{
    res.render('add-course.ejs');
})
app.post('/admin/add-course',authenticate,(req,res)=>{
    try {
        const {id, name, duration} = req.body;
        const query ="INSERT INTO COURSE (COURSE_ID,COURSE_NAME,COURSE_DURATION) VALUES (?,?,?)";
        con.query(query,[id,name,duration],(err,result)=>{
            if(err){
                console.log('Error adding course:', err);
                res.status(500).send(err.message);
            }
            else{
                console.log('Course added successfully!');
                res.redirect('/');
            }
        })
    } catch (error) {
        console.log('Error adding course:', error);
        res.status(500).send('An error occurred while adding the course. Please try again later.');
    }
})


//==================View All Courses ==================//
app.get('/admin/view-courses',authenticate,(req,res)=>{
    try {
        const query = "SELECT * FROM COURSE";
        con.query(query,(err,rs)=>{
            if(err){
                res.status(500).send(err.message);
                console.log('Error viewing courses:', error);
            }
            else{
                res.render('view-courses.ejs',{courses: rs});
            }
        })
    } catch (error) {
        console.log('Error viewing courses:', error);
        res.status(500).send('An error occurred while fetching course data. Please try again later.');
    }
})


///==================Delete a Course ==================//
app.get('/admin/delete-course/:id',authenticate,(req,res)=>{
    try {
        const id = req.params.id;
        const query = "DELETE FROM COURSE WHERE COURSE_ID = ?";
        con.query(query ,[id],(err,result)=>{
            if(err){
                console.log('Error deleting course:', err);
                res.status(500).send(err.message);
            }
            else{


                console.log('Course deleted successfully!');
                res.redirect('/');

            }
        })
        
    } catch (error) {
        console.log('Error deleting course:', error);
        res.status(500).send('An error occurred while deleting the course. Please try again later.');

    }
})

//==================Edit a Course ==================//
app.get('/admin/edit-course/:id',authenticate,(req,res)=>{
    try {
        const query = "SELECT * FROM COURSE WHERE COURSE_ID = ?";
        con.query(query,[req.params.id],(err,rs)=>{

            if(err) {
                console.log('Error fetching course details:', err);
                res.status(500).send(err.message);
            }
            else{
 res.render('edit-course.ejs', { course: rs[0] });

            }
        })
       
        
    } catch (error) {
        
        console.log('Error editing course:', error);
        res.status(500).send('An error occurred while editing the course. Please try again later.');
    }
})

app.post('/admin/edit-course/:id',authenticate,(req,res)=>{
    try {
        const {id} = req.params;
        const {name, duration} = req.body;
        const query = `UPDATE COURSE 
        SET COURSE_NAME = ?, COURSE_DURATION = ?
        WHERE COURSE_ID = ?;`
        con.query(query,[name, duration, id],(err,result)=>{
            if(err){
                console.log('Error updating course:', err);
                res.status(500).send(err.message);
            }
            else{
                console.log('Course details updated successfully!');
                res.redirect('/');
            }
        })
    } catch (error) {
        console.log('Error editing course:', error);
        res.status(500).send('An error occurred while editing the course. Please try again later.');
    }
})


//===========================================================STUDENT FUNCTIONALITIES ==================================================//

app.get("/student/view-courses",authenticate,(req,res)=>{
    try {
        const query = "SELECT * FROM COURSE";
        con.query(query,(err,result)=>{
            if(err){
                console.log('Error fetching courses:', err);
                res.status(500).send(err.message);
            }
            else{
                res.render('student-view-courses.ejs',{courses: result});
            }
        })
    } catch (error) {
        
        console.log('Error fetching courses:', error);

        res.status(500).send('An error occurred while fetching courses. Please try again later.');

    }
})

//==================Apply for a Course ==================//
app.get('/student/apply-course/:id',authenticate,(req,res)=>{
try {
    const id = req.params.id;
    const username = req.cookies.username;
    const checkerQuery = "SELECT * FROM ENROLLMENT WHERE PRN = ? AND C_ID = ?";
    con.query(checkerQuery,[username,id],(err,rs)=>{
        if(err){
            console.log('Error checking enrollment:', err);
            res.status(500).send(err.message);
        }
        if(rs.length >0){
            return res.send('You have already applied for this course.');

        }
        else{

             const query = "INSERT INTO ENROLLMENT (PRN , C_ID) VALUES (?,?);";
    con.query(query,[username,id],(err,result)=>{
        if(err){
            console.log('Error applying for course:', err);
            res.status(500).send(err.message);
        }
        else{
            console.log('Course applied successfully!');
            res.redirect('/');
        }
    })
        }
    })
   
    
    
} catch (error) {
    console.log('Error applying for course:', error);
    res.status(500).send('An error occurred while applying for the course. Please try again later.');
}
})


app.get('/student/my-applied-courses/:id',authenticate,(req,res)=>{
    try {
        const username = req.params.id;
        const query = "SELECT c.COURSE_NAME, c.COURSE_DURATION , c.COURSE_ID FROM COURSE c JOIN ENROLLMENT e ON c.COURSE_ID = e.C_ID WHERE e.PRN = ?";
        con.query(query, [username], (err, result) => {
            if (err) {
                console.log('Error fetching my courses:', err);
                res.status(500).send('An error occurred while fetching my courses. Please try again later.');
            } else {
                
                res.render('my-applied-courses.ejs', { courses: result });
            }
        });
    } catch (error) {
        console.log('Error fetching my courses:', error);
        res.status(500).send('An error occurred while fetching my courses. Please try again later.');
    }
})

//==================Discontinue a Course ==================//
app.get('/student/discontinue-course/:id',authenticate,(req,res)=>{
    try {
        const courseId = req.params.id;
        const username = req.cookies.username;
        const query = "DELETE FROM ENROLLMENT WHERE PRN = ? AND C_ID = ?";
        con.query(query,[username,courseId],(err,result)=>{
            if(err){
                console.log('Error discontinuing course:', err);
                res.status(500).send(err.message);
            }
            else{
                console.log('Course discontinued successfully!');
                res.redirect('/');
            }
        })

    } catch (error) {
        
        console.log('Error discontinuing course:', error);
        res.status(500).send('An error occurred while discontinuing the course. Please try again later.');
    }
})

//==================Logout Route ==================//
app.get('/logout',(req,res)=>{
    res.clearCookie('LoggedIn');
    res.clearCookie('username');
    res.clearCookie('role');
    res.redirect('/login');
})

//==================Student Details Route ==================//


app.get('/admin/student-details/:PRN',authenticate,(req,res)=>{
    try {
    const query = "SELECT * FROM STUDENT WHERE PRN = ?";
    con.query(query,[req.params.PRN],(err,rs)=>{
        if(err){
            console.log('Error fetching student details:', err);    
            res.status(500).send(err.message);
        }
        else{
            const query2 = "SELECT c.COURSE_NAME ,c.COURSE_DURATION FROM COURSE c JOIN ENROLLMENT e ON c.COURSE_ID = e.C_ID WHERE e.PRN = ?;";
            con.query(query2, [req.params.PRN], (err, courses) => {
                if (err) {
                    console.log('Error fetching enrolled courses:', err);
                    res.status(500).send('An error occurred while fetching enrolled courses. Please try again later.');
                } else {
                    res.render('view-details.ejs', { student: rs[0], courses: courses });
                }
            });
        }
    })
     
        
    } catch (error) {


        console.log('Error fetching student details:', error);
        res.status(500).send('An error occurred while fetching student details. Please try again later.');

        
    }
})




app.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
})
