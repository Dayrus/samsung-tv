export async function collect(config, context) {
  if (!context.samsung) throw Object.assign(new Error(),{code:"SAMSUNG_CAPABILITY_REQUIRED"});
  const results=await Promise.all((context.moduleDevices ?? [1,2,3,4].map(i=>`tv${i}`).filter(device=>config[`${device}-ip`]?.trim())).map(async device=>{
    const states=await context.samsung({device,operation:"collect"});
    return Object.entries(states).map(([state,value])=>({device,state,value}));
  }));
  return results.flat();
}
export async function execute(config, command, context) {
  if (!context.samsung || !config[`${command.device}-ip`]?.trim()) throw Object.assign(new Error(),{code:"TV_NOT_CONFIGURED"});
  await context.samsung({...command,operation:"action"});
  return {sent:true};
}
