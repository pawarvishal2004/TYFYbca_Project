

import email

from django.shortcuts import render, redirect
from.models import student

# Create your views here.
def landing_page(request):
    return render(request, 'landing.html')

def about_page(request):
    return render(request, 'about.html')

def students_page(request):
    return render(request, 'students.html')

def events_page(request):
    return render(request, 'events.html')

def careers_page(request):
    return render(request, 'careers.html')

def contact_page(request):
    return render(request, 'contact.html')

# def lms_login(request):
#     return render(request, 'lms_login.html')

def lms_dashboard(request):
    return render(request, 'lms_dashboard.html')

def registration_page(request):
    return render(request, 'registration.html')

def fees_page(request):
     return render(request, 'fees_page.html')


def forget_password(request):
    return render(request, 'forget_password.html')

def admin_offline_fees(request):
    return render(request, 'admin_offline_fees.html')

def study_material(request):
    return render(request, 'study_material.html') 

def result_view(request):
    return render(request, 'result_view.html')

def digital_id(request):
    return render(request, 'digital_id.html')




from django.contrib.auth.decorators import login_required
from django.contrib.auth import logout
from .models import studentAdmission
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.hashers import check_password
from .models import student

def lms_login(request):
    if request.method == "POST":
        email = request.POST.get('email')
        password = request.POST.get('password')

        try:
            user = student.objects.get(email=email)

            if check_password(password, user.password):
                # Session data set karein
                request.session['user_id'] = user.id
                request.session['user_role'] = "admin" if user.is_admin else "student"
                request.session['user_name'] = user.first_name

                if user.is_admin:
                    print("Redirecting to Admin Dashboard")
                    return redirect('admin_dashboard')
                else:
                    return redirect('student_dashboard')
            else:
                messages.error(request, "Password galat hai!")
                return redirect('lms_login')

        except student.DoesNotExist:
            messages.warning(request, "Record not found. Please registration first.")
            return redirect('lms_login')

    return render(request, 'lms_login.html')


#digital id page ka code
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.hashers import check_password
from django.utils import timezone
from datetime import timedelta
from apps.models import student, studentAdmission, IDCardLog  

def digital_id(request):
    user_data = None
    if request.method == "POST":
        email = request.POST.get('email')
        password = request.POST.get('password')

        try:
            user = student.objects.get(email=email)

            if check_password(password, user.password):
                
                thirty_days_ago = timezone.now() - timedelta(days=30)
                
                generation_count = IDCardLog.objects.filter(
                    student_id=user.id,
                    generated_at__gte=thirty_days_ago
                ).count()
                
                if generation_count >= 3:
                    messages.error(request, " Limit Exceeded! Aap 30 dinon mein sirf 3 baar hi ID Card generate kar sakte hain.")
                    return redirect('digital_id')
         
                try:
                    admission_info = studentAdmission.objects.get(email=email) # Agar email dono mein common hai
                    user.photo = admission_info.photo # Student object mein photo manually add kar di
                except studentAdmission.DoesNotExist: 
                    user.photo = None
                
                user_data = user
                
                # Session data set karein
                request.session['user_id'] = user.id
                request.session['user_name'] = user.first_name
           
                IDCardLog.objects.create(student_id=user.id)

                return render(request, 'digital_id.html', {'user_data': user_data})
            else:
                messages.error(request, "Password galat hai!")
                return redirect('digital_id')

        except student.DoesNotExist:
            messages.warning(request, "Record not found. try again.")
            return redirect('digital_id')

    return render(request, 'digital_id.html', {'user_data': user_data})






#fees page ka code 

from django.http import JsonResponse
from django.shortcuts import render,redirect
from .models import studentAdmission
from.models import student
from django.contrib import messages
from django.http import JsonResponse

def fees_page(request):
    if request.method == 'POST':
        email_input = request.POST.get('email').strip()

        student_exists = student.objects.filter(email__iexact=email_input).first()
       


        if not student_exists:
             return JsonResponse({
                'status': 'error', 
                'message': ' Register First! Jo email registration ke waqt use kiya tha, wahi dalein.'
            })
     
        try:
            admission = studentAdmission(
                name=request.POST.get('name'),
                address=request.POST.get('address'),
                mobile=request.POST.get('mobile'),
                parent_mobile=request.POST.get('parent_mobile'),
                email=email_input,
                aadhar_no=request.POST.get('aadhar_no'),
                # Files save karne ke liye request.FILES use hota h
                photo=request.FILES.get('docPhoto'),
                signature=request.FILES.get('docSign'),
                marksheet_10th=request.FILES.get('doc10'),
                marksheet_12th=request.FILES.get('doc12'),
            
                user=request.user if request.user.is_authenticated else None
            
            )
        
            
            admission.save()
            
            messages.success(request, "this information is saved!")
            return JsonResponse({'status': 'success', 'message': 'Data successfully saved!'})
            
            
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': f'System Error: {str(e)}'})
            
            if pay_mode == 'offline':
              return render(request, 'success.html', {'message': 'Offline request submitted!'})
            else:
               return redirect('payment_gateway_url')
            

    return render(request, 'fees_page.html')



from django.shortcuts import render, redirect
from django.http import HttpResponse
from .models import student
from django.contrib.auth.hashers import make_password
from django.contrib import messages





def registration_page(request):
    if request.method == "POST":
        first_name = request.POST.get('first_name')
        middle_name = request.POST.get('middle_name')
        last_name = request.POST.get('last_name')
        email = request.POST.get('email')
        contact = request.POST.get('contact')
        course = request.POST.get('course')
        password = request.POST.get('password')
        cpassword = request.POST.get('cpassword')

        # 1.s Email Check
        if student.objects.filter(email=email).exists():
            messages.error(request, "Email already registered.")
            return redirect('registration_page')

        # 2. Contact Check
        if len(contact) != 10 or not contact.isdigit():
            messages.error(request, "Invalid contact number. Must be 10 digits.")
            return redirect('registration_page')

        # 3. Password Length Check
        if len(password) < 8:
            messages.error(request, "Password must be at least 8 characters.")
            return redirect('registration_page')

        # 4. Password Match Check
        if password != cpassword:
            messages.error(request, "Passwords do not match.")
            
            context = {
                'first_name': first_name, 'middle_name': middle_name,
                'last_name': last_name, 'email': email,
                'contact': contact, 'course': course
            }
            return render(request, 'registration.html', context)

        try:
            obj = student(
                first_name=first_name,
                middle_name=middle_name,
                last_name=last_name,
                email=email,
                contact=contact,
                course=course,
                password=make_password(password)
            )
            obj.save()
            messages.success(request, "Registration successful!..", extra_tags='open_model')
            return redirect('registration_page')
        except Exception as e:
            messages.error(request, f"Error saving data: {e}")
            return redirect('registration_page')

    return render(request, 'registration.html')
   





def get_students(request):
    course_filter = request.GET.get('course', '').strip()
    
    # Agar dropdown empty hai ya "All Courses" select hai
    if not course_filter or course_filter == "All Courses":
        students_qs = student.objects.all()
    else:
        students_qs = student.objects.filter(course=course_filter)

    student_list = []
    for s in students_qs:
        student_list.append({
            'unique_id': s.id,   # Ye roll no ki jagah jayega
            'name': f"{s.first_name} {s.middle_name} {s.last_name}",
            'course': s.course
        })
    
    return JsonResponse({'students': student_list})



def logoutUser(request):
    request.session.flush() 
    return redirect('lms_login')


@login_required(login_url='lms_login') 
def dashboard(request):
    return render(request,'dashboard.html')

  
        
from rest_framework.decorators import api_view
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .serializers import studentSerializer

@api_view(['GET'])
def student_api(request):
    students = student.objects.all()
    serializer = studentSerializer(students, many=True)
    return Response(serializer.data)     


def logout_view(request):
    logout(request)
    return redirect('lms_login') 



import random
from django.core.mail import send_mail
from django.conf import settings

def forget_password(request):
    if request.method == "POST":
        email = request.POST.get('email')
        try:
            user = student.objects.get(email=email)
            
            # 1. OTP Generate
            otp = random.randint(1000, 9999)
            request.session['reset_otp'] = otp 
            request.session['reset_email'] = email
            
            # 2. Email bhejein
            subject = "Password Reset Code - Vikas Education"
            message = f"Hello {user.first_name}, aapka password reset code hai: {otp}"
            from_email = settings.EMAIL_HOST_USER
            recipient_list = [email]
            
            send_mail(subject, message, from_email, recipient_list)
            
            messages.success(request, "Code aapki Gmail par bhej diya gaya hai!")
            return redirect('verify_otp') 
            
        except student.DoesNotExist:
            messages.error(request, "Yeh email registered nahi hai!")
            
    return render(request, 'forgot_password.html')    



def verify_otp(request):
    if request.method == "POST":
        user_otp = request.POST.get('otp')
        if user_otp == str(request.session.get('reset_otp')):
            return redirect('reset_password_page') # Password badalne ka page
        else:
            messages.error(request, "you typed wrong code .")
    return render(request, 'verify_otp.html')
    
    

from django.shortcuts import render, redirect
from django.contrib import messages
from .models import student # Aapka student model
from django.contrib.auth.hashers import check_password, make_password # Hashing ke liye zaroori tools

def change_password(request):
    if request.method == 'POST':
        email_val = request.POST.get('email')
        current_password = request.POST.get('current_password')
        new_password = request.POST.get('new_password')
        confirm_password = request.POST.get('confirm_password')

        try:
        
            student_user = student.objects.get(email__iexact=email_val)
            

            if check_password(current_password, student_user.password):
                
              
                if new_password == confirm_password:
                    
                   
                    student_user.password = make_password(new_password)
                    student_user.save()
                    
                    messages.success(request, "Password successfully update ho gaya!")
                    return redirect('lms_dashboard')
                else:
                    messages.error(request, "Naya password match nahi ho raha!")
            else:
                messages.error(request, "Purana password galat hai!")

        except student.DoesNotExist:
            messages.error(request, "Database mein yeh student nahi mila!")

    return render(request, 'change_password.html')


import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Attendance, student

@csrf_exempt # Seekhne ke liye, baad mein CSRF token use karna behtar hai

def save_attendance(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            attendance_date = data.get('date')
            records = data.get('attendanceData')

            for item in records:
                # Student object dhundein
                s_obj = student.objects.get(id=item['student_id'])
                first_name = getattr(s_obj, 'first_name', '')
                middle_name = getattr(s_obj, 'middle_name', '')
                last_name = getattr(s_obj, 'last_name', '')
                full_name = f"{first_name} {middle_name} {last_name}".strip() or getattr(s_obj, 'name', 'Unknown')
                roll_no = str(s_obj.id)
                course_val = getattr(s_obj, 'course', '')
    
                Attendance.objects.update_or_create(
                    student=s_obj,
                    date=attendance_date,
                    defaults={'status': item['status'], 'roll_no': roll_no, 'name': full_name, 'course': course_val}
                )

            return JsonResponse({'status': 'success', 'message': 'Attendance saved successfully!'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    
    return JsonResponse({'status': 'error', 'message': 'Invalid request'})



# fess tracker ka code
import json
from django.http import JsonResponse
from .models import FeeRecord # Aapka model name
from .models import Attendance, student
@csrf_exempt

def save_fee_record(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            
            t_paid = float(data.get('tuitionPaid', 0))
            u_paid = float(data.get('univPaid', 0))
            t_total = float(data.get('totalTuition', 0))
            u_total = float(data.get('totalUniv', 0))
            
            sum_paid = t_paid + u_paid
            sum_total_fees = t_total + u_total
            rem = sum_total_fees - sum_paid
            
          
            if rem <= 0:
                stat = "PAID"
            elif sum_paid > 0:
                stat = "PARTIAL"
            else:
                stat = "DUE"

            
            obj, created = FeeRecord.objects.update_or_create(
                
                roll_no=data.get('roll'),
                defaults={
                    'student_name': data.get('name'),
                    'course': data.get('course'),
                    'total_tuition': t_total,
                    'total_univ': u_total,
                    'tuition_paid': t_paid,
                    'univ_paid': u_paid,
                    'total_paid': sum_paid,
                    'remaining': rem,
                    'status': stat
                }
            )
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    return render(request, 'admin_offline_fees.html')  
        
        
    
from django.http import JsonResponse
from .models import FeeRecord

def get_fees_records(request):
    records = FeeRecord.objects.all().order_by('-date_updated')
    data = []
    for r in records:
      
        data.append({
            'roll': r.roll_no,
            'name': r.student_name,
            'course': r.course,
            'total_fees': float(r.total_tuition + r.total_univ),
            'tuition_paid': float(r.tuition_paid),
            'university_paid': float(r.univ_paid),
            'total_paid': float(r.total_paid),
            'remaining': float(r.remaining),
            'status': r.status
        })
    return JsonResponse({'records': data})


def admin_offline_fees(request):
    records = FeeRecord.objects.all()
  
    total_tuition = sum(r.tuition_paid for r in records)
    total_uni = sum(r.university_paid for r in records)
    grand_total = total_tuition + total_uni
    
    context = {
        'records': records,
        'total_tuition': total_tuition,
        'total_uni': total_uni,
        'grand_total': grand_total
    }
    return render(request, 'admin_offline_fees.html', context)




# ebook page ka code
from django.http import JsonResponse
from .models import EBook

def upload_ebook(request):
    if request.method == "POST":
        print("POST Data:", request.POST)    
        print("FILES Data:", request.FILES)   
        try:
            
            course = request.POST.get('course')
            subject_code = request.POST.get('subject_code')
            subject_name = request.POST.get('subject_name')
            pdf_file = request.FILES.get('pdf_file')

          
            ebook = EBook.objects.create(
                course=course,
                subject_code=subject_code,
                subject_name=subject_name,
                pdf_file=pdf_file
            )

            return JsonResponse({
                'status': 'success',
                'data': {
                    'course': ebook.course,
                    'subject_code': ebook.subject_code,
                    'subject_name': ebook.subject_name,
                    'file_url': ebook.pdf_file.url,
                    'file_name': ebook.pdf_file.name.split('/')[-1],
                    'date': ebook.upload_date.strftime('%d %b %Y')
                }
            })
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
    return JsonResponse({'status': 'error', 'message': 'Invalid Request Method'})




from django.shortcuts import get_object_or_404

def delete_ebook(request, ebook_id):
    if request.method == "POST":
        ebook = get_object_or_404(EBook, id=ebook_id)
        ebook.pdf_file.delete() # Actual file ko storage se delete karne ke liye
        ebook.delete()          # Database record delete karne ke liye
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error', 'message': 'Invalid request'})




from django.shortcuts import redirect
from django.contrib import messages
from .models import QuestionPaper

def upload_question_paper(request):
    if request.method == "POST":
        print("--- DIRECT HTML FORM HIT SUCCESSFUL ---")
        print("POST Data:", request.POST)      
        print("FILES Data:", request.FILES)    
        
        try:
            
            course = request.POST.get('qp_course')
            semester = request.POST.get('qp_semester')
            subject_name = request.POST.get('qp_subject')
            pdf_file = request.FILES.get('qp_file')

            # Validation check
            if not course or not subject_name or not pdf_file:
                messages.error(request, "⚠️ Course, Subject Name aur File sab zaroori hain!")
                return redirect(request.META.get('HTTP_REFERER', '/lms-admin/dashboard/?tab=question-papers'))

            # Database row create karna
            QuestionPaper.objects.create(
                course=course,
                semester=semester if (semester and semester.strip() != "") else "Not Selected",
                subject_name=subject_name,
                pdf_file=pdf_file
            )

            messages.success(request, " Question Paper successfully save ho gaya!")
            
        except Exception as e:
            print("SAVE ERROR:", str(e))
            messages.error(request, f" Error: {str(e)}")
            
      
        return redirect(request.META.get('HTTP_REFERER', '/lms-admin/dashboard/?tab=question-papers'))
            
    return redirect('/lms-admin/dashboard/?tab=question-papers')

from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from .models import QuestionPaper  

def delete_question_paper(request, qp_id):
    if request.method == "POST":
        try:
            question_paper = get_object_or_404(QuestionPaper, id=qp_id)
            
            if question_paper.pdf_file:
                question_paper.pdf_file.delete() 
                
            question_paper.delete()               
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
            
    return JsonResponse({'status': 'error', 'message': 'Invalid Method'})



from django.shortcuts import redirect
from .models import StudentResult

def upload_student_result(request):
    if request.method == "POST":
        
        academic_year = request.POST.get('academic_year')
        course = request.POST.get('course')
        semester = request.POST.get('semester')
        result_file = request.FILES.get('result_file')

      
        if academic_year and course and semester and result_file:
            StudentResult.objects.create(
                academic_year=academic_year,
                course=course,
                semester=semester,
                result_file=result_file
            )
            
       
        return redirect('/lms-admin/dashboard/?tab=result')
        
    return redirect('/lms-admin/dashboard/')


from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from .models import StudentResult 

def delete_student_result(request, result_id):
    if request.method == "POST":
        try:
            result_obj = get_object_or_404(StudentResult, id=result_id)
            
            # File storage se file delete karne ke liye
            if result_obj.result_file:
                result_obj.result_file.delete()
                
            # Database row delete karne ke liye
            result_obj.delete()
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)})
            
    return JsonResponse({'status': 'error', 'message': 'Invalid Method'})


from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.hashers import check_password, make_password
from .models import student, studentAdmission, EBook, QuestionPaper, StudentResult, Announcement, Course, Event,ContactMessage # Saare models import kiye

def admin_dashboard(request):
  
    if request.session.get('user_role') != 'admin':
        messages.error(request, "Aap Admin nahi hain!")
        return redirect('lms_login')
# admin chnage passwoed code 
    if request.method == 'POST':
        action_type = request.POST.get('action_type')

      
        if action_type == 'change_password' or 'email' in request.POST:
            email_val = request.POST.get('email')
            current_password = request.POST.get('current_password')
            new_password = request.POST.get('new_password')
            confirm_password = request.POST.get('confirm_password')

            try:
                student_user = student.objects.get(email__iexact=email_val)
                if check_password(current_password, student_user.password):
                    if new_password == confirm_password:
                        student_user.password = make_password(new_password)
                        student_user.save()
                        messages.success(request, "Password successfully updated")
                        return redirect('admin_dashboard')
                    else:
                        messages.error(request, " newpassword not matched")
                else:
                    messages.error(request, "old password not matched")
            except student.DoesNotExist:
                messages.error(request, "no record found in database ")
                return redirect('admin_dashboard')
              

        # admin dashbord event ,course,announcement
        elif action_type == 'publish_news':
            title = request.POST.get('news_title')
            date = request.POST.get('news_date')
            desc = request.POST.get('news_desc')
            
            if title and date and desc:
                Announcement.objects.create(title=title, date=date, description=desc)
                messages.success(request, " News Announcement successfully publish")
                return redirect('admin_dashboard')
            else:
                 messages.error(request, "fill all details")

   
        elif action_type == 'create_course':
            name = request.POST.get('course_name')
            code = request.POST.get('course_code')
            duration = request.POST.get('course_duration')
            desc = request.POST.get('course_desc')
            
            if name and code and duration and desc:
                Course.objects.create(name=name, code=code, duration=duration, description=desc)
                messages.success(request, "  Course successfully created")
                return redirect('admin_dashboard')
            else:
                messages.error(request, "fill all details")

        
        elif action_type == 'schedule_event':
            title = request.POST.get('event_title')
            datetime_val = request.POST.get('event_datetime')
            location = request.POST.get('event_location')
            desc = request.POST.get('event_desc')
            
            if title and datetime_val and location and desc:
                Event.objects.create(title=title, datetime=datetime_val, location=location, description=desc)
                messages.success(request, " Event successfully schedule")
                return redirect('admin_dashboard')
            else:
                messages.error(request, "fill all details")

    students_list = student.objects.all()
    admissions_list = studentAdmission.objects.all()
    
    all_data = []
    for s in students_list:
        admission_detail = admissions_list.filter(email__iexact=s.email.strip()).first()
        student_info = {
            'id': s.id,
            'full_name': f"{s.first_name} {s.middle_name} {s.last_name}",
            'course': s.course,
            'email': s.email,
            'mobile': s.contact,
            'parent_mobile': admission_detail.parent_mobile if admission_detail else "N/A",
            'photo': admission_detail.photo.url if admission_detail and admission_detail.photo else None,
            'signature': admission_detail.signature.url if admission_detail and admission_detail.signature else None,
            'marksheet_10th': admission_detail.marksheet_10th.url if admission_detail and admission_detail.marksheet_10th else None,
            'marksheet_12th': admission_detail.marksheet_12th.url if admission_detail and admission_detail.marksheet_12th else None,
        }
        all_data.append(student_info)

    ebooks_list = EBook.objects.all().order_by('-upload_date')
    qp_list = QuestionPaper.objects.all().order_by('-upload_date')
    student_results = StudentResult.objects.all().order_by('-id')
    contact_messages = ContactMessage.objects.all().order_by('-created_at')

    # FINAL CONTEXT
    context = {
        'all_data': all_data,
        'ebooks': ebooks_list,
        'QuestionPapers': qp_list,
        'StudentResults': student_results,
        'contact_messages': contact_messages,
    }
    
    return render(request, 'admin_dashboard.html', context)




 # yee ebook ka data

from django.shortcuts import render, redirect
from apps.models import EBook, QuestionPaper, StudentResult  # Sahi model import karein

def student_dashboard(request): 
    print("====== DEBUG: student_dashboard function call hua! ======")
    print(f"Current Session User Role: {request.session.get('user_role')}")
    print(f"Current Session User ID: {request.session.get('user_id')}") 
   
    if not request.session.get('user_role') == 'student':
        return redirect('lms_dashboard')
  
    all_ebooks = EBook.objects.all().order_by('-id')
    all_qps = QuestionPaper.objects.all().order_by('-id')
    all_results = StudentResult.objects.all().order_by('-id')
    print(f"--- DEBUG: Database mein mili kul ebooks count = {EBook.objects.all().count()} ---")
    print(f"--- DEBUG: Database mein mili kul question papers count = {QuestionPaper.objects.all().count()} ---")
    print(f"--- DEBUG: Database mein mili kul student results count = {StudentResult.objects.all().count()} ---")
   
    context = {
         'EBooks': all_ebooks,
        'QuestionPapers': all_qps,
        'StudentResults': all_results,
     
    }
    

    return render(request, 'lms_dashboard.html', context)


from django.shortcuts import render, redirect
from django.contrib import messages
from apps.models import ContactMessage  


def contact(request):
    if request.method == "POST":
        name = request.POST.get('name')
        email = request.POST.get('email')
        subject = request.POST.get('subject')
        message = request.POST.get('message')

        print("\n=== LIVE DATA RECEIVED FROM FORM ===")
        print(f"Name: {name}")
        print(f"Email: {email}")
        print(f"Subject: {subject}")
        print(f"Message: {message}")
        print("====================================\n")

        if name and email and subject and message:
            ContactMessage.objects.create(
                name=name,
                email=email,
                subject=subject,
                message=message
            )
            messages.success(request, " Message Saved!")
            return redirect('contact_submit')
        else:
            print(" ERROR: All fields are required!")
            
    return render(request, 'contact.html')

def events_view(request):
    print("\n=== DEBUG: DATABASE EVENTS ===")

  

    upcoming_events = Event.objects.all().order_by('datetime')
    print(f"Total events found: {upcoming_events.count()}")
    return render(request, 'events.html', {'upcoming_events': upcoming_events})