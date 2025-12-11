import UserModel from "./UserModel.js";
// Handler functions
const CreateUser = async function(req, res) {

  try {
    const UserObj =  req.body;
    const user = await UserModel.create(UserObj);
    res.status(201).json(user);
    
  } catch (error) {
    console.log(error)
    res.status(500).json({
      message: "Internal Server Error",
      error: error
    })
  }
}

const getAllUsers = async function(req, res) {
  try {

    const user = await UserModel.find() 

    if(user.length != 0){
      res.status(200).json({
        message:user
      })
    } else{
      res.status(404).json({
        message : "did not find any user"
      })
    }
  } catch (error) {
    res.status(500).json({
      status:"Internal Server Error",
      message: error.message
    })
    
  }
}

const getUser = async function(req, res) {
    try {
    const id = req.params.id.trim()
    const user = await UserModel.findById(id)

    if(user){
      res.status(200).json({
        message:user
      })
    } else{
      res.status(404).json({
        message:"did not find any user id"

      })
    }
  } catch (error) {
    res.status(500).json({
      message:"internal Server Error",
      error: error.message

    })
  }
}

const DeleteUser = async function(req, res) {
  try {
    let {id} = req.params
    id = id.trim();
    const user = await UserModel.findByIdAndDelete(id)

    if(!user){
      return res.status(404).json({
        message:"did not find user id"
      })
    } else{
      return res.status(200).json({
        status:"success",
        message:"user found and deleted",
        user

      })
    }
  } catch (error) {
    return res.status(500).json({
      message:"internal Server Error",
      error: error.message

    })
  }
}

export {CreateUser, getAllUsers, getUser, DeleteUser}