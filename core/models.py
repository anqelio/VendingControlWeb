from django.db import models

# Create your models here.
class PaymentType(models.Model):
    payment_id = models.AutoField(primary_key=True)
    type = models.CharField(max_length=50)
    
    class Meta:
        db_table='paymenttype'
        
        
class OperatingMode(models.Model):
    id_mode = models.AutoField(primary_key=True)
    mode = models.CharField()
    
    class Meta:
        db_table = 'operatingmode'
        
        
class ServicePriority(models.Model):
    id_priority = models.AutoField(primary_key=True)
    priority = models.CharField()
    
    class Meta:
        db_table = 'servicepriority'
        
        
class StatusMachine(models.Model):
    status_id = models.AutoField(primary_key=True)
    status = models.CharField(max_length=50)
    
    class Meta:
        db_table = 'statusmachine'
        
        
class TimeZone(models.Model):
    id_zone = models.AutoField(primary_key=True)
    time_zone = models.CharField()
    
    class Meta:
        db_table = 'timezone'
        

class Roles(models.Model):
    role_id = models.AutoField(primary_key=True)
    role = models.CharField(max_length=50)
    
    class Meta:
        db_table = 'roles'

        
class Users(models.Model):
    user_id = models.AutoField(primary_key=True)
    full_name = models.CharField(max_length=100)
    email = models.CharField(max_length=50)
    phone = models.CharField(max_length=20)
    password = models.CharField(max_length=50)
    hashed_password = models.CharField(max_length=100)
    role_id = models.ForeignKey(Roles, on_delete=models.DO_NOTHING, db_column='role_id')
    
    class Meta:
        db_table = 'users'
    

class VendingMachines(models.Model):
    machine_id = models.AutoField(primary_key=True)
    model = models.CharField(max_length=50)
    payment_type = models.ForeignKey(PaymentType, on_delete=models.DO_NOTHING, db_column='payment_id')
    total_revenue = models.FloatField()
    serial_number = models.IntegerField()
    inventory_number = models.IntegerField()
    producer = models.CharField(max_length=50)
    production_date = models.DateField()
    commission_date = models.DateField()
    last_verification_date = models.DateField()
    verification_interval_months = models.IntegerField()
    resource_hours = models.IntegerField()
    next_verification_date = models.DateField()
    status_id = models.ForeignKey(StatusMachine, on_delete=models.DO_NOTHING, db_column='status_id')
    production_country = models.CharField(max_length=50)
    inventory_date = models.DateField()
    verification_employee_id = models.ForeignKey(Users, on_delete=models.DO_NOTHING, db_column='user_id')
    change = models.IntegerField()
    name_machine = models.CharField()
    address = models.CharField()
    coordinates = models.CharField()
    opening_hours = models.CharField()
    notes = models.CharField()
    time_zone = models.ForeignKey(TimeZone, on_delete=models.DO_NOTHING, db_column='id_zone')
    service_priority = models.ForeignKey(ServicePriority, on_delete=models.DO_NOTHING, db_column='id_priority')
    operating_mode = models.ForeignKey(OperatingMode, on_delete=models.DO_NOTHING, db_column='id_mode')
    
    
    class Meta:
        db_table = 'vendingmachines'