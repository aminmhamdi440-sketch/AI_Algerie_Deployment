function sum(a, b) {
    return a + b;
}

// Complex algorithm test: Fibonacci with memoization
function fib(n, memo = {}) {
    if (n in memo) return memo[n];
    if (n <= 2) return 1;
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
    return memo[n];
}

console.log(fib(50));
