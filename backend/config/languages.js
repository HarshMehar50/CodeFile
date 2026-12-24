// Every language a project can use. To support a new one, add it here.
module.exports = {
    python: {
        label: 'Python',
        starterCode: 'print("Hello World")\n'
    },
    javascript: {
        label: 'JavaScript',
        starterCode: 'console.log("Hello World");\n'
    },
    java: {
        label: 'Java',
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World");
    }
}
`
    },
    c: {
        label: 'C',
        starterCode: `#include <stdio.h>

int main() {
    printf("Hello World\\n");
    return 0;
}
`
    },
    cpp: {
        label: 'C++',
        starterCode: `#include <iostream>

int main() {
    std::cout << "Hello World" << std::endl;
    return 0;
}
`
    },
    go: {
        label: 'Go',
        starterCode: `package main

import "fmt"

func main() {
    fmt.Println("Hello World")
}
`
    },
    bash: {
        label: 'Bash',
        starterCode: 'echo "Hello World"\n'
    }
};
