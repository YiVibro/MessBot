import chromadb.utils.embedding_functions as embeding_functions
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from huggingface_hub import InferenceClient
from fastapi.middleware.cors import CORSMiddleware
import os
import chromadb
from transformers import pipeline
import uuid


from dbConnect import get_mongo_collection

app = FastAPI()

origins = [
    "http://localhost:5173",  
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,              # allow specific frontend origins
    allow_credentials=True,
    allow_methods=["*"],                # allow all HTTP methods
    allow_headers=["*"],                # allow all headers
)

chroma_client=chromadb.PersistentClient(path="./products_data")

chroma_collection = chroma_client.get_or_create_collection(name="products")
    
def combined_query(query: str):
    results = chroma_collection.query(
        query_texts=[query],
        n_results=3
    )

    formatted_results = ""
    for i in range(len(results["documents"][0])):
        doc = results["documents"][0][i]
        metadata = results["metadatas"][0][i]
        formatted_results += f"- Product: {metadata.get('name', '')}\n  Category: {metadata.get('category', '')}\n  Info: {doc}\n\n"

    final_prompt = f"""
You are a helpful AI shopping assistant. A user asked about product availability on our website.
Your job is to respond politely and helpfully based on our product database.

User Query: "{query}"

Top Matching Products in Database:
{formatted_results or 'No matching products found.'}

Instructions:
- If relevant products are found, confirm their availability with a friendly tone.
- If no relevant products are found, apologize sincerely and suggest checking other categories or similar items.

Respond below:
"""

    return final_prompt

        
# ----- REQUEST MODEL -----
class QueryRequest(BaseModel):
    message: str
    userId:str


@app.get("/")
def greet():
    return f"Hello world"

chat_history = {}
@app.post("/product_enquiry")
def call_huggingface_api(request:QueryRequest):#
   user_message=request.message
   user_id=request.userId
   intent="unknown"
   history=[]
   if user_id not in chat_history:
    chat_history[user_id] = []

    #here user intent is classified
    try:
        intent=zero_shot_classify(user_message)
        print(intent)
    except Exception as e:
        print(str(e))
        intent="Unknown"

   if intent == 'product_query':
       product_context=str(combined_query(user_message))
       chat_history[user_id].append({"role": "user", "content": user_message}) 
       chat_history[user_id].append({"role": "system", "content": product_context})
       history=chat_history[user_id][-6:]
   elif intent=="chitchat":
       history=[
           {"role":"system","content":"You are chitchating with the user"},
           {"role":"user","content":user_message}
       ]

   try:
        client=InferenceClient(
            provider="novita",
            api_key=os.environ["HF_TOKEN"]
        )
        completion = client.chat.completions.create(
                model="meta-llama/Llama-3.1-8B-Instruct",
                    messages=history,
)
        
        bot_reply=completion.choices[0].message.content

        chat_history[user_id].append({"role":"assistant","content":bot_reply})
        print(completion.choices[0].message.content)
        return {"response":bot_reply}
   except Exception as e:
       raise HTTPException(status_code=500, detail=str(e))


client = InferenceClient(token=os.getenv("HF_TOKEN"))  
def zero_shot_classify(message):
    result = client.zero_shot_classification(
        message,
        candidate_labels=["product_query", "chitchat"],
        model="facebook/bart-large-mnli"
    )
    return result[0]["label"]  # Most likely intent

# message="do you have shoes"
# userId="1234"
# print(call_huggingface_api(message,userId))









