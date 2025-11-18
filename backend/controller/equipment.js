
const EquipmentModel = require('../models/equipment');
const updateEquipmentStats = require('../utils/updateEquipmentStats');
const { scheduleWorkOrder } = require('../controller/workOrderController');
module.exports = {
  // EquipmentDetailspost: async (req, res) => {
  //   console.log(req.body)
  //   try {
  //     const { equipmentid,equipmentname,department, make, modelno, suplier,
  //       warranty,warrantyFrom,warrantyTo,purchasedate,maintenancedate,maintenancepriority,location,groupname,usermanual,usermanual1,manual,installationdate} = req.body;
  //     const result = new EquipmentModel({
  //       equipmentid:equipmentid,
  //       equipmentname:equipmentname,
  //       department: department,
  //       make: make,
  //       modelno: modelno,
  //       purchasedate: purchasedate,
  //       installationdate: installationdate,
  //       suplier:suplier,
  //       warranty:warranty,
  //       warrantyFrom:warrantyFrom,
  //       warrantyTo:warrantyTo,
  //       maintenancedate:maintenancedate,
  //       maintenancepriority:maintenancepriority,
  //       location:location,
  //       groupname:groupname,
  //       manual:manual,
  //       usermanual:usermanual,
  //       usermanual1:usermanual1
  //     });
  //     await result.save();
  //     scheduleWorkOrder();
  //       return res.status(201).json({ message: 'Success', result });
  //   } catch (err) {
  //     res.status(400).json({
  //       err: err.message,
  //     });
  //   }
  // },

  EquipmentDetailspost: async (req, res) => {
    console.log(req.body);
    try {
      const {
        equipmentid,
        equipmentname,
        department,
        make,
        modelno,
        suplier,
        warranty,
        warrantyFrom,
        warrantyTo,
        expriation,
        expriationFrom,
        expriationTo,
        purchasedate,
        maintenancedate,
        maintenancepriority,
        location,
        groupname,
        usermanual,
        usermanual1,
        manual,
        installationdate,
        spareparts // ✅ capture spareparts array
      } = req.body;
  
      const result = new EquipmentModel({
        equipmentid,
        equipmentname,
        department,
        make,
        modelno,
        purchasedate,
        installationdate,
        suplier,
        warranty,
        warrantyFrom,
        warrantyTo,
        expriation,
        expriationFrom,
        expriationTo,
        maintenancedate,
        maintenancepriority,
        location,
        groupname,
        manual,
        usermanual,
        usermanual1,
        spareparts // ✅ store it in MongoDB
      });
  
      await result.save();
      scheduleWorkOrder();
  await updateEquipmentStats();
      return res.status(201).json({ message: 'Success', result });
    } catch (err) {
      res.status(400).json({
        err: err.message
      });
    }
  },
  
  EquipmentDetailsget: async (req, res) => {
    try{
      const result = await EquipmentModel.find();
     res.status(200).json(result);
     return res
     }catch(err){
     res.status(400).json({
         err:err
      })
    }
  },
  EquipmentDetailsupdate: async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
     const updatedWorkOrder = await EquipmentModel.findByIdAndUpdate(id, updates, { new: true });
    if (updatedWorkOrder) {
      await updateEquipmentStats();
      return res.status(200).json({ message: 'Equipments updated successfully' });
    }
    return res.status(200).json(updatedWorkOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
 },
 EquipmentDetailsdelete: async (req, res) => {
    try{
        await EquipmentModel.findByIdAndDelete(req.params.id);
      res.status(200).json({message:"Equipments deleted successfully"});
    }catch(err){
      res.status(400).json({
          err:err
      })
    }
 },
 getManualByModelNo: async (req, res) => {
  try {
    const modelno = req.params.modelno.trim();

    if (!modelno) {
      return res.status(400).json({ message: 'Model number is required' });
    }

    // Use case-insensitive exact match
    const equipment = await EquipmentModel.findOne({
      modelno: { $regex: new RegExp(`^${modelno}$`, 'i') }
    });

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    // Ensure we return both manual and usermanual1 values
    return res.status(200).json({
      manual: equipment.manual || '',
      usermanual1: equipment.usermanual1 || ''
    });
  } catch (error) {
    console.error('Error fetching manual by modelno:', error);
    return res.status(500).json({ message: 'Server error' });
  }
}


};

