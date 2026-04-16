CREATE DATABASE University;
USE University;

CREATE TABLE student (
PRN INT PRIMARY KEY ,
Name VARCHAR(30) NOT NULL,
AGE INT ,
EMAIL VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE course (
COURSE_ID INT AUTO_INCREMENT PRIMARY KEY ,
COURSE_NAME VARCHAR(30) NOT NULL,
COURSE_DURATION VARCHAR(10)
);

CREATE TABLE Enrollment (
ID INT PRIMARY KEY AUTO_INCREMENT ,
PRN INT ,
C_ID INT ,
foreign key (PRN) references student(prn) on delete cascade ,
foreign key (C_ID) references course(course_id) on delete cascade
); 

	
