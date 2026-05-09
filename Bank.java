import java.util.*;
import java.io.*;

class Bank {
    ArrayList<Account> accounts = new ArrayList<>();
    String filename = "accounts.txt";

    // create account
    void createAccount(int accNo, String name, double balance) {
        if (balance < 0) {
            System.out.println("Balance cannot be negative");
        }
        if (findAccount(accNo) != null) {
            System.out.println("Account number already exists");
        }
        Account a = new Account(accNo, name, balance);// constructor
        accounts.add(a);
        System.out.println("Account created successfully");
    }

    // find account
    Account findAccount(int accNo) {
        for (Account a : accounts) {
            if (a.accNo == accNo) {
                return a;
            }
        }
        return null;
    }

    // deposit
    void deposit(int accNo, double amt) {
        Account a = findAccount(accNo);
        if (a == null) {
            System.out.println("Account not found");
            return;
        }
        if (amt <= 0) {
            System.out.println("Invalid amount");
            return;
        }
        a.balance += amt;
        System.out.println("Depsit successfull");
    }

    // withdraw
    void withdraw(int accNo, double amt) {
        Account a = findAccount(accNo);
        if (a == null) {
            System.out.println("Account not found");
            return;
        }
        if (amt <= 0) {
            System.out.println("Invalid amount");
            return;
        }
        if (a.balance < amt) {
            System.out.println("Insufficient balance");
            return;
        }
        a.balance -= amt;
        System.out.println("Successfull withdrawal");
    }

    // transfer
    void transfer(int fromAcc, int toAcc, double amt) {
        Account sender = findAccount(fromAcc);
        Account reciever = findAccount(toAcc);
        if (sender == null || reciever == null) {
            System.out.println("Account not found");
        }
        if (amt <= 0) {
            System.out.println("Invalid amount");
        }
        if (sender.balance < amt) {
            System.out.println("Insufficient balance");
        }
        sender.balance -= amt;
        reciever.balance += amt;
        sender.transactions.add("Transfered" + amt + "to" + toAcc);
        reciever.transactions.add("Recieved" + amt + "from" + fromAcc);
        System.out.println("Transfer Successfull");
    }
    // saving the data in file

    void saveToFile() {
        try {
            PrintWriter pw = new PrintWriter(new FileWriter(filename));
            for (Account a : accounts) {
                pw.println(a.accNo + "," + a.name + "," + a.balance);
            }
            pw.close();
        } catch (Exception e) {
            System.out.println("Error saving file");
        }
    }

    // loading from file
    void loadFromFile() {
        try {
            File f = new File(filename);
            if (!f.exists())
                return;
            Scanner sc = new Scanner(f);
            while (sc.hasNextLine()) {
                String line = sc.nextLine();
                String parts[] = line.split(",");

                int accNo = Integer.parseInt(parts[0]);
                String name = parts[1];
                double bal = Double.parseDouble(parts[2]);

                accounts.add(new Account(accNo, name, bal));
            }
            sc.close();
        } catch (Exception e) {
            System.out.println("Error loading a file");
        }
    }
}