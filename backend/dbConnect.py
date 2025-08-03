from pymongo import MongoClient
from dotenv import load_dotenv
import os 

load_dotenv()

def get_mongo_collection():
    api=os.getenv("MONGO_URI")

    client=MongoClient(api)

    db=client["tot_bot"]

    collection=db['products']
    return collection,client

