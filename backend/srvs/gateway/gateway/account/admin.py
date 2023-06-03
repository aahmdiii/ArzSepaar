from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


class UserAdmin(BaseUserAdmin):
    _fieldsets = BaseUserAdmin.fieldsets
    _fieldsets[1][1]["fields"] += ("phone",)
    _fieldsets[1][1]["fields"] += ("allowed_ip",)
    _fieldsets[1][1]["fields"] += ("company",)

    fieldsets = _fieldsets


admin.site.register(User, UserAdmin)
