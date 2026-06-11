const Joi = require('joi');

const schemas = {  
  job: Joi.object().keys({
    id: Joi.string().required(),
    slug: Joi.string().required(),
    title: Joi.string().required(),
    company: Joi.object().keys({
      name: Joi.string().required(),
    }).required(),
    location: Joi.object().keys({
      raw: Joi.string().allow(null),
      city: Joi.string().allow(null),
      region: Joi.string().allow(null),
      country: Joi.string().allow(null),
    }).required(),
    remote: Joi.boolean().required(),
    workplace_type: Joi.string().required(),
    url: Joi.string().uri().required(),
    tags: Joi.array().items(Joi.string()).required(),
    tags_normalized: Joi.array().items(Joi.string()).required(),
    job_types: Joi.array().items(Joi.string()).required(),
    job_types_normalized: Joi.array().items(Joi.string()).required(),
    description: Joi.string().required(),
    created_at: Joi.object().keys({
      unix: Joi.number().required(),
      iso_utc: Joi.string().isoDate().required(),
    }).required(),
  }),
  
  jobs: Joi.array().items(
    Joi.object().keys({
      id: Joi.string().required(),
      slug: Joi.string().required(),
      title: Joi.string().required(),
      company: Joi.object().keys({
        name: Joi.string().required(),
      }).required(),
      location: Joi.object().keys({
        raw: Joi.string().allow(null),
        city: Joi.string().allow(null),
        region: Joi.string().allow(null),
        country: Joi.string().allow(null),
      }).required(),
      remote: Joi.boolean().required(),
      workplace_type: Joi.string().required(),
      url: Joi.string().uri().required(),
      tags: Joi.array().items(Joi.string()).required(),
      tags_normalized: Joi.array().items(Joi.string()).required(),
      job_types: Joi.array().items(Joi.string()).required(),
      job_types_normalized: Joi.array().items(Joi.string()).required(),
      description: Joi.string().required(),
      created_at: Joi.object().keys({
        unix: Joi.number().required(),
        iso_utc: Joi.string().isoDate().required(),
      }).required(),
    })
  ),
};

module.exports = schemas;