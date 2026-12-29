
const express = require("express");
const { buildSchema } = require("graphql");
const { createHandler } = require("graphql-http/lib/use/express");

// --------------------------------------------------
// 1. Fake Database (In-memory array)
// --------------------------------------------------

let students = [
    {
        id: "1",
        name: "Deepak Dhull",
        branch: "CSE",
        semester: 3,
        cgpa: 8.4
    },
    {
        id: "2",
        name: "Riya Sharma",
        branch: "CSE-DS",
        semester: 3,
        cgpa: 9.1
    },
    {
        id: "3",
        name: "Aman Verma",
        branch: "IT",
        semester: 3,
        cgpa: 7.6
    }
];

let nextId = 4;

// --------------------------------------------------
// 2. GraphQL Schema
// --------------------------------------------------

const schema = buildSchema(`
    type Student {
        id: ID!
        name: String!
        branch: String!
        semester: Int!
        cgpa: Float
    }

    type Query {
        hello: String
        students: [Student!]!
        student(id: ID!): Student
        studentsByBranch(branch: String!): [Student!]!
    }

    type Mutation {
        addStudent(
            name: String!,
            branch: String!,
            semester: Int!,
            cgpa: Float
        ): Student!

        updateStudent(
            id: ID!,
            name: String,
            branch: String,
            semester: Int,
            cgpa: Float
        ): Student

        deleteStudent(id: ID!): Boolean!
    }
`);

// --------------------------------------------------
// 3. Resolvers
// --------------------------------------------------

const root = {

    // QUERIES (READ DATA)

    hello: () => {
        return "Hello from GraphQL!";
    },

    students: () => {
        return students;
    },

    student: ({ id }) => {
        return students.find(s => s.id === id) || null;
    },

    studentsByBranch: ({ branch }) => {
        return students.filter(
            s => s.branch.toLowerCase() === branch.toLowerCase()
        );
    },

    // MUTATIONS (CREATE DATA)

    addStudent: ({ name, branch, semester, cgpa }) => {

        const student = {
            id: String(nextId++),
            name,
            branch,
            semester,
            cgpa
        };

        students.push(student);

        return student;
    },

    // UPDATE DATA

    updateStudent: ({ id, ...changes }) => {

        const student = students.find(s => s.id === id);

        if (!student) {
            return null;
        }

        Object.keys(changes).forEach(key => {
            if (changes[key] !== undefined) {
                student[key] = changes[key];
            }
        });

        return student;
    },

    // DELETE DATA

    deleteStudent: ({ id }) => {

        const before = students.length;

        students = students.filter(s => s.id !== id);

        return students.length < before;
    }
};

// --------------------------------------------------
// 4. Express Server
// --------------------------------------------------

const app = express();

app.all(
    "/graphql",
    createHandler({
        schema: schema,
        rootValue: root
    })
);

// --------------------------------------------------
// 5. Start Server
// --------------------------------------------------

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(
        `GraphQL API running at http://localhost:${PORT}/graphql`
    );
});
