import mongoose, { trusted } from "mongoose";

const noteSchema = new mongoose.Schema({
 title: {
    type: String,
    required: [true, 'Note title is required'],
    trim: true,
     minlength: [1, 'Title cannot be empty'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },

  content: {
    type: String,
    required: [true, 'Note content is required'],
    trim: true,
    validate: {
      validator: function (value) {
        return value.trim().length > 0
      },
      message: 'Note content cannot be empty'
    }
  },

    //connecting each note to its owner
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
},{
    timestamps:true //to say at what time we created it
})
//now we convert schema into model
const Note = mongoose.model("Note",noteSchema)
//here Note is database and we export it to connect for API's
export default Note