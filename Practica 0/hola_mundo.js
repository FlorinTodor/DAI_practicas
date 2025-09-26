console.log("Hola, mundo!");

// Acceso a mongodb
import { MongoClient } from 'mongodb';

const uri = "mongodb://root:example@localhost:27017/";

const client = new MongoClient(uri);

 try{
    const database = client.db("DAI");
    const test = database.collection("test");
    const todo_cursor = await test.find();
    const lista_todo = await todo_cursor.toArray();
    for (let todo of lista_todo) {
        console.log(todo);
    }

 }catch(e){
    console.error("Error al conectar con DB:", e);
 }

