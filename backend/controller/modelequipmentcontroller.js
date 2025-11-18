const ModelEquipment = require('../models/modelEquipment');

const { assignWorkOrder } = require('./modelworkorder');

const Equipmentcreate = async (req, res) => {
    console.log("🚨 CONTROLLER HIT");
  console.log("BODY:", req.body);
  try {
    console.log('Incoming equipment:', req.body);
    const {
      equipment_id,
      timestamp,
      equipment_status,
      failure_type,
      department,
      priority,
      due_date,
      equipmentname
    } = req.body;
    
    const result = new ModelEquipment({
      equipmentid: equipment_id,
      timestamp:timestamp,
      equipmentstatus: equipment_status,
      failuretype: failure_type,
      department:department,
      priority:priority,
      duedate: due_date  ,
      equipmentname:equipmentname
    });
    console.log("📦 Equipment saved, now calling assignWorkOrder...");
      // await result.save();
    await assignWorkOrder(result.toObject());

    return res.status(201).json({ message: 'Success', result });
  } catch (err) {
    console.error('Error creating equipment:', err);
    return res.status(400).json({ error: err.message });
  }
};


 const Equipmentget = async (req, res) => {
  console.log(req.body)
  try {
    const spareparts = await ModelEquipment.find();
    res.status(200).json(spareparts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const Equipmentupdate = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
     const updatedWorkOrder = await ModelEquipment.findByIdAndUpdate(id, updates, { new: true });
    if (updatedWorkOrder) {
      return res.status(200).json({ message: 'Deaprtment updated successfully' });
    }
    return res.status(200).json(updatedWorkOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
 };
const Equipmentdelete = async (req, res) => {
    try{
        await ModelEquipment.findByIdAndDelete(req.params.id);
      res.status(200).json({message:"Deaprtment deleted successfully"});
    }catch(err){
      res.status(400).json({
          err:err
      })
    }
 };


module.exports = {  Equipmentcreate,Equipmentget, Equipmentupdate, Equipmentdelete};