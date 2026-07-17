from django.contrib import admin
from django.urls import path, include
from portfolio_website_app import views
from AI_JOB_ASSISTANT import UploadDocumentAPI, GetJobsAPI, OptimizeResumeAPI, ChatBotAPI, clear_history

urlpatterns = [
    path('', views.home_page, name='home-page'),
    path('application-generator', views.ApplicationGeneratorApi.as_view(), name='application-generator'),
    path('deep-research', views.DeepResearchApi.as_view(), name='deep-research'),
    path('code-generator', views.CodeGeneratorApi.as_view(), name='deep-research'),
    path('ai-job-assistant/upload', UploadDocumentAPI.as_view(), name='ai-job-assistant-upload-resume'),
    path('ai-job-assistant/get-jobs', GetJobsAPI.as_view(), name='ai-job-assistant-get-jobs'),
    path('ai-job-assistant/optimize-resume', OptimizeResumeAPI.as_view(), name='ai-job-assistant-optimize-resume'),
    path('ai-job-assistant/chat', ChatBotAPI.as_view(), name='ai-job-assistant-chat'),
    path('ai-job-assistant/clear-history', clear_history, name='ai-job-assistant-clear-history'),
]