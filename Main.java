import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Bank bank = new Bank();
        bank.loadFromFile();
        while (true) {
            System.out.println("\n 1.Create Account");
            System.out.println("2.Deposit Money");
            System.out.println("3.Withdraw Money");
            System.out.println("4.Check Balance");
            System.out.println("5.Display details");
            System.out.println("6.Transfer");
            System.out.println("7.Transaction history");
            System.out.println("8.Exit");
            System.out.println("Enter your choice: ");
            int choice;
            try {
                choice = sc.nextInt();
            } catch (Exception e) {
                System.out.println("Enter numbers only");
                sc.nextInt();
                continue;
            }
            if (choice == 1) {
                System.out.print("Enter accNo name balance: ");
                int no = sc.nextInt();
                String name = sc.next();
                double bal = sc.nextDouble();
                bank.createAccount(no, name, bal);
            }

            else if (choice == 2) {
                System.out.print("Enter accNo and amount: ");
                bank.deposit(sc.nextInt(), sc.nextDouble());
            }

            else if (choice == 3) {
                System.out.print("Enter accNo and amount: ");
                bank.withdraw(sc.nextInt(), sc.nextDouble());
            }

            else if (choice == 4) {
                System.out.print("Enter accNo: ");
                Account a = bank.findAccount(sc.nextInt());
                if (a != null)
                    System.out.println("Balance: " + a.balance);
                else
                    System.out.println("Account not found");
            }

            else if (choice == 5) {
                System.out.print("Enter accNo: ");
                Account a = bank.findAccount(sc.nextInt());
                if (a != null)
                    a.displaydetails();
                else
                    System.out.println("Account not found");
            }

            else if (choice == 6) {
                System.out.print("Enter sender receiver amount: ");
                bank.transfer(sc.nextInt(), sc.nextInt(), sc.nextDouble());
            }


            else if (choice == 8) {
                bank.saveToFile();
                System.out.println(" Data saved.Thank you!");
                break;
            }

            else if(choice==7){
                System.out.println("Enter accno");
                Account a=bank.findAccount(sc.nextInt());
                if(a!=null){
                    a.showTransactions();
                }
                else{
                    System.out.println("Account not found");
                }
            }
            

            else {
                System.out.println("Invalid choice");
            }
        }
    }
}
