 
 
 export const findOne = async ({
    model ,
    filters ={},
    select="",
    populate=[],
}={})=>{
    return await model.findOne(filters).select(select).populate(populate); 
};

 export const find = async ({
    model ,
    filters ={},
    select="",
    populate=[],
}={})=>{
    return await model.find(filters).select(select).populate(populate); 
};

export const findById = async ({
    model,
    id ="",
    select="",
    populate=[],
}={})=>{
    return await model.findById(id).select(select).populate(populate);
};


export const create = async ({
    model,
     data= [{}],
      options= {validateBeforSave: true},
    }={})=>{    
    return await model.create(data, options);
};

export const updateOne = async ({
    model,
    filters={},
     data= {},
      options= {runValidators: true},
    }={})=>{    
    return await model.updateOne(filters,data, options);
};
  

 export const findOneAndUpdate = async ({
    model ,
    filters ={},
    data={},
    select="",
    populate=[],
    options = {runValidators: true, new :true},

} = {})=>{
    return await model.findOneAndUpdate(filters,{  $set: data, $inc: { __v: 1 }},options)
    .select(select)
    .populate(populate); 
};

export const deleteOne = async ({
    model,
    filters={},
    }={})=>{    
    return await model.deleteOne(filters);
};
  
