
const MakeModel = require('../models/make');
module.exports = {
  MakeDetailspost: async (req, res) => {
    console.log('MAKE',req.body)
    try {
      const {makename,location} = req.body;
      const result = new MakeModel({
        makename:makename,
        location:location

      });
      await result.save();
        return res.status(201).json({ message: 'Success', result });
    } catch (err) {
      res.status(400).json({
        err: err.message,
      });
    }
  },
  MakeDetailsget: async (req, res) => {
    try{
      const result = await MakeModel.find();
     res.status(200).json(result);
     return res
     }catch(err){
     res.status(400).json({
         err:err
      })
    }
  },
  MakeDetailsupdate: async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
     const updatedWorkOrder = await MakeModel.findByIdAndUpdate(id, updates, { new: true });
    if (updatedWorkOrder) {
      return res.status(200).json({ message: 'Make updated successfully' });
    }
    return res.status(200).json(updatedWorkOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
 },
 MakeDetailsdelete: async (req, res) => {
    try{
        await MakeModel.findByIdAndDelete(req.params.id);
      res.status(200).json({message:"Make deleted successfully"});
    }catch(err){
      res.status(400).json({
          err:err
      })
    }
 }
};