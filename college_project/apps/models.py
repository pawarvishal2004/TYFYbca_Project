from django.db import models

class student(models.Model): 
    
    COURSE_CHOICES = [
        ('BCA','BCA (Bachelor of Computer Applications)'),
        ('B.Tech','B.Tech (Computer Science)'),
        ('MCA','MCA (Master of Computer Applications)'),
        ('B.Sc','B.Sc (Information Technology)'),
    ] 
    first_name= models.CharField(max_length=100)
    middle_name = models.CharField(max_length=50, blank=True, null=True)
    last_name = models.CharField(max_length=50)
    contact = models.CharField(max_length=10)
    email = models.EmailField(unique=True)
    course = models.CharField(max_length=100, choices=COURSE_CHOICES, blank=False, null=False)
    password = models.CharField(max_length=255)
    is_admin = models.BooleanField(default=False)
    def __str__(self):
        return f"{self.first_name} {self.last_name}"





from django.contrib.auth.models import User

class studentAdmission(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=100)
    address = models.TextField()
    mobile = models.CharField(max_length=10)
    parent_mobile = models.CharField(max_length=10)
    email = models.EmailField()
    aadhar_no = models.CharField(max_length=12)
    
    # Documents
    photo = models.ImageField(upload_to='docs/photos/')
    signature = models.ImageField(upload_to='docs/signatures/')
    marksheet_10th = models.FileField(upload_to='docs/marksheet10/')
    marksheet_12th = models.FileField(upload_to='docs/marksheet12/')

    def __str__(self):
        return self.name


class IDCardLog(models.Model):
    student_id = models.IntegerField()  
    generated_at = models.DateTimeField(auto_now_add=True)  

    def __str__(self):
        return f"Student ID {self.student_id} - Generated at {self.generated_at}"


from .models import student  

class Attendance(models.Model):
    
     COURSE_CHOICES = [
        ('BCA','BCA '),
        ('B.Tech','B.Tech '),
        ('MCA','MCA '),
        ('B.Sc','B.Sc '),
    ] 
    
     STATUS_CHOICES = [
        ('Present', 'Present'),
        ('Absent', 'Absent'),
    ]
     roll_no = models.CharField(max_length=20, null=True, blank=True)
     name = models.CharField(max_length=100)
     course = models.CharField(max_length=50, choices=student.COURSE_CHOICES, )
     student = models.ForeignKey(student, on_delete=models.CASCADE)
     date = models.DateField()
     status = models.CharField(max_length=10, choices=STATUS_CHOICES)

     def __str__(self):
        return f"{self.student.first_name} - {self.date} - {self.status}"
    
    
class FeeRecord(models.Model):
    roll_no = models.CharField(max_length=50, unique=True)
    student_name = models.CharField(max_length=255)
    course = models.CharField(max_length=100)
    total_tuition = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_univ = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tuition_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    univ_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    # Ye auto-calculate honge save karte waqt
    total_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    remaining = models.DecimalField(max_digits=10, decimal_places=2, default=0)    
    status = models.CharField(max_length=20, choices=[('PAID', 'Paid'), ('PARTIAL', 'Partial'), ('DUE', 'Due')])
    
    date_updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.student_name} - {self.roll_no}"
    
    
class EBook(models.Model):
    course = models.CharField(max_length=100)
    subject_code = models.CharField(max_length=50, blank=True, null=True)
    subject_name = models.CharField(max_length=200)
    pdf_file = models.FileField(upload_to='ebooks/')
    upload_date = models.DateField(auto_now_add=True)

    def __str__(self):
        return self.subject_name    
    
    
    
    


class QuestionPaper(models.Model):
    course = models.CharField(max_length=50)
    semester = models.CharField(max_length=50, blank=True, null=True, default="Not Selected")
    subject_name = models.CharField(max_length=200)
    pdf_file = models.FileField(upload_to='question_papers/') # Alag folder me save hoga
    upload_date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.subject_name} ({self.course} - Sem {self.semester})"




class StudentResult(models.Model):
    academic_year = models.CharField( max_length=20)  # e.g., "2025-2026"
    course = models.CharField(max_length=20)         # e.g., "BCA"
    semester = models.CharField(max_length=20)       # e.g., "1st Semester"
    result_file = models.FileField(upload_to='results_pdfs/')
    upload_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.course} - {self.semester} ({self.academic_year})"
    
    


class Announcement(models.Model):
    title = models.CharField(max_length=255)
    date = models.DateField()
    description = models.TextField()

class Course(models.Model):
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50)
    duration = models.CharField(max_length=50)
    description = models.TextField()

class Event(models.Model):
    title = models.CharField(max_length=255)
    datetime = models.DateTimeField()
    location = models.CharField(max_length=255)
    description = models.TextField()
    
    


class ContactMessage(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    subject = models.CharField(max_length=255)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)  # Kis date-time par message aaya

    def __str__(self):
        return f"Message from {self.name} - {self.subject}"    