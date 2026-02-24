from django.shortcuts import render, redirect

# Create your views here.
def vending_machines(request):
    return render(request, 'vending_machines.html', {
        'active_view': 'machines'
    })

def calendar_service(request):
    """"

    """
    return render(request, 'calendar_service.html', {
        'active_view': 'calendar'
    })
    
def work_schedule(request):
    return render(request, 'work_schedule.html', {
        'active_view': 'schedule'
    })