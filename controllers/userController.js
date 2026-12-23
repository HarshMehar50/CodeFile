export signup = (req , res)=>{
    try{

    }catch (error){
        res.status(500).json({
            status: 'error',
            msg: error.msg
        });
    }
}