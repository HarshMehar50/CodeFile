// Every language a project can use. To support a new one, add it here and in
// piston/install-languages.js. `runtime` is the language's name in Piston.
module.exports = {
    python: {
        label: 'Python',
        runtime: 'python',
        fileName: 'main.py',
        starterCode: 'print("Hello World")\n'
    },
    javascript: {
        label: 'JavaScript',
        runtime: 'javascript',
        fileName: 'main.js',
        starterCode: 'console.log("Hello World");\n'
    },
    java: {
        label: 'Java',
        runtime: 'java',
        fileName: 'Main.java',
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World");
    }
}
`
    },
    c: {
        label: 'C',
        runtime: 'c',
        fileName: 'main.c',
        starterCode: `#include <stdio.h>

int main() {
    printf("Hello World\\n");
    return 0;
}
`
    },
    cpp: {
        label: 'C++',
        runtime: 'c++',
        fileName: 'main.cpp',
        starterCode: `#include <iostream>

int main() {
    std::cout << "Hello World" << std::endl;
    return 0;
}
`
    },
    go: {
        label: 'Go',
        runtime: 'go',
        fileName: 'main.go',
        starterCode: `package main

import "fmt"

func main() {
    fmt.Println("Hello World")
}
`
    },
    bash: {
        label: 'Bash',
        runtime: 'bash',
        fileName: 'main.sh',
        starterCode: 'echo "Hello World"\n'
    }
};
