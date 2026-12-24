const mongoose = require('mongoose');
const projectModel = require('../models/projectModel');
const languages = require('../config/languages');
const { fail, serverError } = require('../utils/respond');

const MAX_NAME_LENGTH = 60;
const MAX_CODE_LENGTH = 100000;

// Each of these returns an error message, or null when the value is fine
const nameError = (name) => {
    if (typeof name !== 'string' || !name.trim()) return 'Project name is required';
    if (name.trim().length > MAX_NAME_LENGTH) return `Project name can be at most ${MAX_NAME_LENGTH} characters`;
    return null;
};

const codeError = (code) => {
    if (typeof code !== 'string') return 'Code must be text';
    if (code.length > MAX_CODE_LENGTH) return `Code can be at most ${MAX_CODE_LENGTH} characters`;
    return null;
};

const publicProject = (project) => ({
    id: project._id,
    name: project.name,
    language: project.language,
    code: project.code, // left out of the JSON when it wasn't loaded
    createdAt: project.createdAt,
    updatedAt: project.updatedAt
});

// Every query on a single project uses this filter, so a user can only reach
// their own. Someone else's project looks the same as one that doesn't exist.
const ownProject = (req) => ({ _id: req.params.id, owner: req.user._id });

// Turns malformed ids into a 404 before they reach the database
exports.checkId = (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) return fail(res, 404, 'Project not found');
    next();
};

exports.getLanguages = (req, res) => {
    res.status(200).json({
        status: 'success',
        languages: Object.entries(languages).map(([id, { label }]) => ({ id, label }))
    });
};

exports.createProject = async (req, res) => {
    try {
        const { name, language } = req.body || {};

        const error = nameError(name);
        if (error) return fail(res, 400, error);
        if (typeof language !== 'string' || !Object.hasOwn(languages, language)) {
            return fail(res, 400, 'Choose a supported language');
        }

        const project = await projectModel.create({
            name: name.trim(),
            language,
            code: languages[language].starterCode,
            owner: req.user._id
        });

        return res.status(201).json({ status: 'success', project: publicProject(project) });
    } catch (error) {
        return serverError(res, error);
    }
};

exports.getProjects = async (req, res) => {
    try {
        // The list doesn't need the code, so don't load it
        const projects = await projectModel
            .find({ owner: req.user._id })
            .select('-code')
            .sort({ updatedAt: -1 });

        return res.status(200).json({ status: 'success', projects: projects.map(publicProject) });
    } catch (error) {
        return serverError(res, error);
    }
};

exports.getProject = async (req, res) => {
    try {
        const project = await projectModel.findOne(ownProject(req));
        if (!project) return fail(res, 404, 'Project not found');

        return res.status(200).json({ status: 'success', project: publicProject(project) });
    } catch (error) {
        return serverError(res, error);
    }
};

// Handles both renaming (name) and saving (code)
exports.updateProject = async (req, res) => {
    try {
        const { name, code } = req.body || {};
        const changes = {};

        if (name !== undefined) {
            const error = nameError(name);
            if (error) return fail(res, 400, error);
            changes.name = name.trim();
        }
        if (code !== undefined) {
            const error = codeError(code);
            if (error) return fail(res, 400, error);
            changes.code = code;
        }
        if (!Object.keys(changes).length) return fail(res, 400, 'Nothing to update');

        const project = await projectModel.findOneAndUpdate(
            ownProject(req),
            { $set: changes },
            { returnDocument: 'after' }
        );
        if (!project) return fail(res, 404, 'Project not found');

        return res.status(200).json({ status: 'success', project: publicProject(project) });
    } catch (error) {
        return serverError(res, error);
    }
};

exports.deleteProject = async (req, res) => {
    try {
        const project = await projectModel.findOneAndDelete(ownProject(req));
        if (!project) return fail(res, 404, 'Project not found');

        return res.status(200).json({ status: 'success', msg: 'Project deleted' });
    } catch (error) {
        return serverError(res, error);
    }
};
