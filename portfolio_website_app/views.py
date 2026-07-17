from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from APPLICATION_GENERATOR import application_generator
from DEEP_RESEARCH import deep_search_agent
from CODE_GENERATOR import code_generator_agent


def home_page(request):
    return render(request, 'index.html', {
        'name' : 'Muhammad Hassan Ali',
        'phone_number' : '+923313678826',
        'email' : 'gkvobusiness@gmail.com',
        'github_link' : 'https://github.com/Hassan-LowPingDev',
        'linkedin_link' : 'www.linkedin.com/in/hassan-dec',
        'technologies' : [
            'django', 'DRF', 'LangChain', 'LangGraph', 'SQL', 'Docker', 'PyTorch', 'Scikit Learn'
        ],
        'skills' : [
            'Agentic Ai Systems',
            'RAG (Retrieval-Augmented Generation)',
            'Backend Development',
            'API Integration and Development'
        ],
        'projects' : [
            ''
        ]
    })


    
class ApplicationGeneratorApi(APIView):
    def post(self, request, *args, **kwargs):
        user_query = request.data.get('query', '')
        if user_query:
            response = application_generator.invoke({
                'query': user_query
            })
            return Response({
                'application_code' : response['application']
            })
        return Response({"error": "query is required"}, status=400)


class DeepResearchApi(APIView):
    def post(self, request, *args, **kwargs):
        user_query = request.data.get('query', '')
        if user_query:
            response = deep_search_agent.invoke({
                'query' : user_query,
            })
            return Response({
                'deep_research_result' : response['final_output'].strip()
            })
        return Response({"error": "query is required"}, status=400)
    


class CodeGeneratorApi(APIView):
    def post(self, request, *args, **kwargs):
        user_query = request.data.get('query', '')
        if user_query:
            response = code_generator_agent.invoke({
                'query' : user_query,
                'framework' : 'python'
            })
            return Response({
                'code' : response['final_output']
            })
        return Response({"error": "query is required"}, status=400)