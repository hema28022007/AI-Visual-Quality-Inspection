import csv
import os
import secrets
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.conf import settings
from quality_inspection.models import UserProfile, Product


class Command(BaseCommand):
    help = "Seeds product P-PLATE01 and standard role users (Admin, Engineer, Supervisor)"

    def add_arguments(self, parser):
        parser.add_argument('--admin-password', type=str, default=None, help='Password for admin account')
        parser.add_argument('--engineer-password', type=str, default=None, help='Password for engineer account')
        parser.add_argument('--supervisor-password', type=str, default=None, help='Password for supervisor account')
        parser.add_argument(
            '--reset-passwords',
            action='store_true',
            help='Reset existing user passwords even if no env/CLI password was explicitly provided',
        )

    def handle(self, *args, **options):
        self.stdout.write("Seeding product details...")
        csv_path = settings.BASE_DIR / 'product_details.csv'

        if csv_path.exists():
            with open(csv_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    pid = row.get('product_id', '').strip()
                    pname = row.get('product_name', '').strip()
                    desc = row.get('description', '').strip()
                    if pid:
                        _, created = Product.objects.get_or_create(
                            product_id=pid,
                            defaults={'product_name': pname, 'description': desc}
                        )
                        status = "Created" if created else "Exists"
                        self.stdout.write(f"  [{status}] Product: {pid} - {pname}")
        else:
            _, created = Product.objects.get_or_create(
                product_id='P-PLATE01',
                defaults={
                    'product_name': 'Demonstration metal plate',
                    'description': 'Synthetic centered plate with scratches or pits'
                }
            )
            status = "Created" if created else "Exists"
            self.stdout.write(f"  [{status}] Product: P-PLATE01 - Demonstration metal plate")

        self.stdout.write("\nSeeding user accounts...")
        users_data = [
            {
                'username': 'admin',
                'explicit_password': options.get('admin_password') or os.getenv('SEED_ADMIN_PASSWORD'),
                'email': 'admin@visualquality.internal',
                'role': 'ADMIN',
                'is_staff': True,
                'is_superuser': True,
                'employee_id': 'ADM-001',
            },
            {
                'username': 'engineer',
                'explicit_password': options.get('engineer_password') or os.getenv('SEED_ENGINEER_PASSWORD'),
                'email': 'engineer@visualquality.internal',
                'role': 'ENGINEER',
                'is_staff': False,
                'is_superuser': False,
                'employee_id': 'ENG-104',
            },
            {
                'username': 'supervisor',
                'explicit_password': options.get('supervisor_password') or os.getenv('SEED_SUPERVISOR_PASSWORD'),
                'email': 'supervisor@visualquality.internal',
                'role': 'SUPERVISOR',
                'is_staff': False,
                'is_superuser': False,
                'employee_id': 'SUP-202',
            },
        ]

        reset_passwords = options.get('reset_passwords', False)

        for u in users_data:
            user, created = User.objects.get_or_create(
                username=u['username'],
                defaults={
                    'email': u['email'],
                    'is_staff': u['is_staff'],
                    'is_superuser': u['is_superuser'],
                }
            )
            user.is_staff = u['is_staff']
            user.is_superuser = u['is_superuser']

            assigned_password = None
            if u['explicit_password']:
                assigned_password = u['explicit_password']
                user.set_password(assigned_password)
            elif created or reset_passwords or not user.has_usable_password():
                assigned_password = secrets.token_urlsafe(12)
                user.set_password(assigned_password)

            user.save()

            profile, prof_created = UserProfile.objects.get_or_create(
                user=user,
                defaults={'role': u['role'], 'employee_id': u['employee_id']}
            )
            if not prof_created and (profile.role != u['role'] or profile.employee_id != u['employee_id']):
                profile.role = u['role']
                profile.employee_id = u['employee_id']
                profile.save()

            status = "Created" if created else "Updated"
            if assigned_password:
                self.stdout.write(
                    f"  [{status}] User: {u['username']} | Role: {u['role']} | Password: {assigned_password}"
                )
            else:
                self.stdout.write(
                    f"  [{status}] User: {u['username']} | Role: {u['role']} | Password: (unchanged; set SEED_{u['role']}_PASSWORD or pass --reset-passwords to regenerate)"
                )

        self.stdout.write(self.style.SUCCESS("\nSeeding successfully completed."))
