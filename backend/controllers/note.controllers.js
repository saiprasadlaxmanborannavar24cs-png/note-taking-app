
//exporting this function bcoz to use while routing
import Note from "../models/note.model.js";

//creating a new note
export const createNote = async(req,res)=>{
    try{
        const {title,content}=req.body;

        //checking whether title and content are provided
        //trim() removes extra spaces and checks for empty values
        if(
            typeof title !== "string" ||
            typeof content !== "string" ||
            !title.trim() ||
            !content.trim()
        )
        {
            return res.status(400).json({
                message:"title and content are required bruhhh"
            });
        }

        //to save data
        //also connecting the note to the logged-in user
        const newNote = new Note({
            title,
            content,
            user: req.userId
        });

        await newNote.save();
        //to save data in MongoDB
        //await makes us wait until the data is stored in DB
        //for await we have to write async to the function

        res.status(201).json(newNote);
        //to show status at frontend and response shown will be data we sent

    }
    catch(error)
    {
        //checking whether the error is related to Mongoose validation
        if(error.name === "ValidationError" || error.name === "CastError")
        {
            return res.status(400).json({message:error.message});
        }

        res.status(500).json({message:error.message});
    }
}


//to receive all created notes (i.e. data)
export const getNote = async(req, res) => {
    try {
        //fetching only notes belonging to the logged-in user
        const notes = await Note.find({
            user: req.userId
        }).sort({createdAt: -1});

        res.status(200).json(notes);

    } catch(error) {
        res.status(500).json({message: error.message});
    }
}


//now if want to update the existing data
export const updateNote=async(req,res)=>{
    try {
        const {title,content}=req.body;

        //checking whether updated title and content are valid
        if(
            typeof title !== "string" ||
            typeof content !== "string" ||
            !title.trim() ||
            !content.trim()
        )
        {
            return res.status(400).json({
                message:"title and content are required"
            });
        }

        //updating only the note belonging to the logged-in user
        const updatedNote= await Note.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {title,content},
            {
                new:true,
                runValidators:true
            }
        );

        //new:true returns the updated note
        //runValidators:true checks Mongoose validation during update

        if(!updatedNote){
            return res.status(404).json({message:"Note not found"});
        }

        res.status(200).json(updatedNote);

    } catch (error) {

        //400 means invalid data or invalid MongoDB ID
        if(error.name === "ValidationError" || error.name === "CastError"){
            return res.status(400).json({message:error.message});
        }

        res.status(500).json({message:error.message});
    }
}


//fxn for deleting
export const deleteNote=async(req,res)=>{
    try {
        //deleting only the note belonging to the logged-in user
        const deletedNote= await Note.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if(!deletedNote){
            return res.status(404).json({message:"Note not found"});
        }

        res.status(200).json({message:"Note deleted successfully"});

    } catch (error) {

        //checking whether the provided note ID is invalid
        if(error.name === "CastError"){
            return res.status(400).json({message:"Invalid note ID"});
        }

        res.status(500).json({message:error.message});
    }
}
