import { ExternalExpert } from "../models/ExternalExpert";
import { IExternalExpert } from "../types";
import { AppError } from "../middleware/errorHandler";

export const createExpert = async (
  data: Partial<IExternalExpert>,
): Promise<IExternalExpert> => {
  const { name, title, organization, field } = data;

  if (!name || !title || !organization || !field) {
    throw new AppError("专家姓名、职称、所属单位、研究领域均为必填项", 400);
  }

  const existing = await ExternalExpert.findOne({ name, organization });
  if (existing) {
    throw new AppError(`该单位已存在专家「${name}」`, 400);
  }

  const expert = new ExternalExpert({
    name: name.trim(),
    title: title.trim(),
    organization: organization.trim(),
    field: field.trim(),
    email: data.email?.trim(),
    phone: data.phone?.trim(),
  });

  return await expert.save();
};

export const getExpertById = async (
  id: string,
): Promise<IExternalExpert | null> => {
  return await ExternalExpert.findById(id);
};

export const getAllExperts = async (filters?: {
  field?: string;
  organization?: string;
  keyword?: string;
}): Promise<IExternalExpert[]> => {
  const query: Record<string, unknown> = {};

  if (filters?.field) {
    query.field = { $regex: filters.field, $options: "i" };
  }
  if (filters?.organization) {
    query.organization = { $regex: filters.organization, $options: "i" };
  }
  if (filters?.keyword) {
    const kw = { $regex: filters.keyword, $options: "i" };
    query.$or = [{ name: kw }, { organization: kw }, { field: kw }];
  }

  return await ExternalExpert.find(query).sort({ createdAt: -1 });
};

export const updateExpert = async (
  id: string,
  data: Partial<IExternalExpert>,
): Promise<IExternalExpert | null> => {
  const expert = await ExternalExpert.findById(id);
  if (!expert) {
    throw new AppError("专家不存在", 404);
  }

  const updateData: Partial<IExternalExpert> = {};
  if (data.name !== undefined) updateData.name = data.name.trim();
  if (data.title !== undefined) updateData.title = data.title.trim();
  if (data.organization !== undefined) {
    updateData.organization = data.organization.trim();
  }
  if (data.field !== undefined) updateData.field = data.field.trim();
  if (data.email !== undefined) {
    updateData.email = data.email ? data.email.trim() : undefined;
  }
  if (data.phone !== undefined) {
    updateData.phone = data.phone ? data.phone.trim() : undefined;
  }

  if (
    (updateData.name && updateData.name !== expert.name) ||
    (updateData.organization && updateData.organization !== expert.organization)
  ) {
    const checkName = updateData.name || expert.name;
    const checkOrg = updateData.organization || expert.organization;
    const duplicate = await ExternalExpert.findOne({
      name: checkName,
      organization: checkOrg,
      _id: { $ne: id },
    });
    if (duplicate) {
      throw new AppError(`该单位已存在专家「${checkName}」`, 400);
    }
  }

  return await ExternalExpert.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

export const deleteExpert = async (id: string): Promise<void> => {
  const expert = await ExternalExpert.findById(id);
  if (!expert) {
    throw new AppError("专家不存在", 404);
  }

  const result = await ExternalExpert.findByIdAndDelete(id);
  if (!result) {
    throw new AppError("删除专家失败", 500);
  }
};
