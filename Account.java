import java.util.*;
class Account{
    ArrayList<String> transactions=new ArrayList<>();
    int accNo;
    String name;
    double balance;
    Account(int accNo,String name,double balance){
        this.accNo=accNo;
        this.name=name;
        this.balance=balance;
    }
    void deposit(double amount){
        balance+=amount;
        transactions.add("Deposited"+amount);
        System.out.println("Amount deposited successfully");
    }
    void withdraw(double amount){
        if(balance>=amount){
            balance-=amount;
            transactions.add("Withdrawn"+amount);
            System.out.println("Money withdrawed successfully");
        }
        else{
            System.out.println("Balance is low.Money cannot be withdrawed");
        }
    }
    void checkbalance(){
        System.out.println("Total balance: "+balance);
    }
    void displaydetails(){
        System.out.println("Account number: "+accNo);
        System.out.println("Name: "+name);
        System.out.println("Balance "+balance);
    }
    void showTransactions(){
        if(transactions.isEmpty()){
            System.out.println("No transactions yet");
            return;
        }
        System.out.println("Transaction History");
        for(String t:transactions){
            System.out.println(t);
        }
    }
}