from django.contrib import admin
from.models import student,IDCardLog,studentAdmission,Attendance,FeeRecord,EBook,ContactMessage,QuestionPaper,StudentResult,Announcement,Course,Event

# Register your models here.
admin.site.register(student)
admin.site.register(IDCardLog)

admin.site.register(studentAdmission)


admin.site.register(Attendance)

admin.site.register(FeeRecord)
admin.site.register(EBook)
admin.site.register(QuestionPaper)
admin.site.register(StudentResult)
admin.site.register(Announcement)
admin.site.register(Course)
admin.site.register(Event)
admin.site.register(ContactMessage)