from django.urls import path, include
from . import views
from django.contrib import admin
# from django.urls import path,include
from django.conf import settings
from django.conf.urls.static import static

from django.conf import settings

urlpatterns = [
    path('', views.landing_page, name='landing'),
    path('about/',views.about_page,name='about'), 
    path('students/', views.students_page,name='students'),
    # path('events/',views.events_page,name='events'),
    path('careers/', views.careers_page,name='careers'),
    path('contact/',views.contact_page,name='contact'),
    path('lms/login/',views.lms_login,name='lms_login'),
    # path('lms/dashboard/',views.lms_dashboard,name='lms_dashboard'),
    path('registration/',views.registration_page,name='registration_page'),
    path('lms-admin/dashboard/', views.admin_dashboard, name='admin_dashboard'),
    path('lms/logout/', views.logoutUser, name='logout'),
    path('lms/forget_password/',views.forget_password,name='forget_password'),
    path('fees_page/', views.fees_page, name='fees_page'),
    path('lms/digital_id/', views.digital_id, name='digital_id'),
     path('lms/study-material/', views.study_material, name='study_material'),
     path('lms/result/', views.result_view, name='result_view'),
     path('lms/change_password/', views.change_password, name='change_password'),
     path('get-students/', views.get_students, name='get_students'),
     path('save-attendance/', views.save_attendance, name='save_attendance'),
    #  path('lms/changepassword/', views.admin_change_password, name='admin_change_password'),
     path('save-fee-record/', views.save_fee_record, name='save_fee_record'),
     path('get-fees-records/', views.get_fees_records, name='get_fee_records'),
     path('admin/offline-fees/', views.admin_offline_fees, name='admin_offline_fees'),
     path('upload-ebook/', views.upload_ebook, name='upload_ebook'),
     path('delete-ebook/<int:ebook_id>/', views.delete_ebook, name='delete_ebook'),
    # path('admin_dashboard/upload_question_paper/', views.upload_question_paper, name='upload_question_paper'),
    path('upload-question-paper/', views.upload_question_paper, name='upload_question_paper'),
    path('delete-question-paper/<int:qp_id>/', views.delete_question_paper, name='delete_question_paper'),
    path('upload-student-result/', views.upload_student_result, name='upload_student_result'),
    path('delete-student-result/<int:result_id>/', views.delete_student_result, name='delete_student_result'),
     path('lms/dashboard/', views.student_dashboard, name='student_dashboard'),
     path('contact/submit/', views.contact, name='contact_submit'),
     path('events/', views.events_view, name='events'),
   
]



if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    
    