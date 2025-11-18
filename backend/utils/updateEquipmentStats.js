const EquipmentModel = require('../models/equipment');
const WorkOrder = require('../models/WorkOrder');

const updateEquipmentStats = async () => {
  const equipments = await EquipmentModel.find();

  for (const eq of equipments) {
    const eqId = eq.equipmentid?.toLowerCase().trim();

    const workorders = await WorkOrder.find({
      equipmentid: { $regex: new RegExp(`^${eqId}$`, 'i') }
    }).sort({ createdAt: 1 });

    if (!workorders.length) {
      console.log(`❌ No work orders found for equipment: ${eq.equipmentid}`);
      continue;
    }

    let failureCount = 0;
    let totalDowntime = 0;
    let totalUptime = 0;
    let lastCompletedTime = null;
    const failureEvents = [];

 for (const wo of workorders) {
  let inProgressTime = null;
  let completedTime = null;

  const isEmergency = wo.workordertype?.toLowerCase() === 'em';

  if (isEmergency) {
    // For EM, failure starts when work order is created
    inProgressTime = new Date(wo.createdAt);
  }

  for (const h of wo.history) {
    const status = h.status?.toLowerCase();
    if ((status === 'in progress' || status === 'inprogress') && !isEmergency && !inProgressTime) {
      inProgressTime = new Date(h.timestamp);
    }
    if (status === 'completed') {
      completedTime = new Date(h.timestamp);
    }
  }

  if (inProgressTime && completedTime) {
    const downtime = (completedTime - inProgressTime) / (1000 * 60 * 60); // in hours
    totalDowntime += downtime;
    failureCount += 1;

    failureEvents.push({
      start: inProgressTime,
      end: completedTime,
      durationHours: parseFloat(downtime.toFixed(2)),
    });

    if (lastCompletedTime) {
      const uptime = (inProgressTime - lastCompletedTime) / (1000 * 60 * 60);
      totalUptime += uptime;
    }

    lastCompletedTime = completedTime;
  }
}


    const mttr = failureCount > 0 ? totalDowntime / failureCount : 0;
    const mtbf = failureCount > 0 ? totalUptime / failureCount : 0;

    const latestWO = workorders[workorders.length - 1];
    let currentStatus = 'Working';


if (latestWO && Array.isArray(latestWO.history)) {
  const type = latestWO.workordertype?.toLowerCase();
  let latestHistoryStatus = null;

  // Find the last valid status from history (starting from end)
  for (let i = latestWO.history.length - 1; i >= 0; i--) {
    const s = latestWO.history[i]?.status?.toLowerCase();
    if (s) {
      latestHistoryStatus = s;
      break;
    }
  }

  if (['sm', 'em'].includes(type)) {
    if (['inprogress', 'reopening'].includes(latestHistoryStatus)) {
      currentStatus = 'Under Maintenance';
    } else if (['pending', 'completed', 'closed'].includes(latestHistoryStatus)) {
      currentStatus = 'Working';
    }
  }
}



    eq.status = currentStatus;
    eq.failureCount = failureCount;
    eq.totalDowntime = totalDowntime;
    eq.totalUptime = totalUptime;
    eq.mttr = mttr;
    eq.mtbf = mtbf;
    eq.failureEvents = failureEvents; // ✅ Save array of failures with timestamps

    await eq.save();
    console.log(`✅ Updated ${eq.equipmentid}: Failures=${failureCount}, Events=${failureEvents.length}`);
  }

  console.log('🏁 Equipment stats updated.');
};


module.exports = updateEquipmentStats;
