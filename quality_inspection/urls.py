from django.urls import path
from . import views

urlpatterns = [
    # UI Web Pages
    path('', views.dashboard_view, name='home'),
    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('inspect/single/', views.single_inspection_view, name='single_inspection'),
    path('inspect/batch/', views.batch_inspection_view, name='batch_inspection'),
    path('reviews/', views.supervisor_reviews_view, name='supervisor_reviews'),
    path('history/', views.inspection_history_view, name='inspection_history'),
    path('history/export/csv/', views.export_inspections_csv_view, name='export_inspections_csv'),
    path('inspections/<uuid:record_id>/', views.inspection_detail_view, name='inspection_detail'),
    path('inspections/<uuid:record_id>/export/pdf/', views.export_inspection_pdf_view, name='export_inspection_pdf'),
    path('performance/', views.model_performance_view, name='model_performance'),
    path('products/', views.product_management_view, name='product_management'),
    
    # Auth & Demo quick-switch
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('switch/<str:username>/', views.quick_switch_view, name='quick_switch'),

    # REST APIs
    path('api/products/', views.ProductListCreateAPIView.as_view(), name='api_products'),
    path('api/inspections/single/', views.SingleInspectionAPIView.as_view(), name='api_single_inspection'),
    path('api/inspections/batch/', views.BatchInspectionAPIView.as_view(), name='api_batch_inspection'),
    path('api/batches/<uuid:batch_id>/status/', views.BatchStatusAPIView.as_view(), name='api_batch_status'),
    path('api/inspections/<uuid:record_id>/', views.InspectionDetailAPIView.as_view(), name='api_inspection_detail'),
    path('api/inspections/<uuid:record_id>/review/', views.SupervisorReviewAPIView.as_view(), name='api_supervisor_review'),
    path('api/performance/', views.ModelPerformanceAPIView.as_view(), name='api_model_performance'),
]
